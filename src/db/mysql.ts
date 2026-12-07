import mysql from 'mysql2/promise';
import type { Pool, PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise';

declare global {
  var _mysqlPool: Pool | undefined;
}

export function isMysqlConfigured(): boolean {
  return Boolean(
    process.env.DB_HOST &&
      process.env.DB_HOST.trim() !== '' &&
      process.env.DB_NAME &&
      process.env.DB_NAME.trim() !== '' &&
      process.env.DB_USER &&
      process.env.DB_USER.trim() !== ''
  );
}

export function isPostgresConfigured(): boolean {
  return Boolean(
    process.env.SQL_HOST &&
      process.env.SQL_HOST.trim() !== '' &&
      process.env.SQL_DB_NAME &&
      process.env.SQL_DB_NAME.trim() !== '' &&
      process.env.SQL_USER &&
      process.env.SQL_USER.trim() !== ''
  );
}

let _mysqlProbeResult: boolean | null = null;
let _mysqlProbePromise: Promise<boolean> | null = null;

export function getMysqlPool(): Pool {
  if (!isMysqlConfigured()) {
    throw new Error(
      'MySQL environment variables (DB_HOST, DB_NAME, DB_USER, DB_PASSWORD) are not configured.'
    );
  }

  if (!global._mysqlPool) {
    global._mysqlPool = mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
      connectTimeout: 3000,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 5,
      idleTimeout: 60000,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      timezone: 'Z',
    });
  }

  return global._mysqlPool;
}

export async function shouldUseMysql(): Promise<boolean> {
  if (!isMysqlConfigured()) return false;
  if (_mysqlProbeResult !== null) return _mysqlProbeResult;
  if (_mysqlProbePromise) return _mysqlProbePromise;

  _mysqlProbePromise = (async () => {
    try {
      const pool = getMysqlPool();
      await pool.query('SELECT 1 AS ok');
      _mysqlProbeResult = true;
      return true;
    } catch (err: any) {
      if (isPostgresConfigured()) {
        console.warn(
          `[DB] MySQL (${process.env.DB_HOST}:${process.env.DB_PORT || 3306}) unreachable in preview sandbox (${err?.code || err?.message}); using Cloud SQL PostgreSQL.`
        );
        _mysqlProbeResult = false;
        return false;
      }
      return true;
    } finally {
      _mysqlProbePromise = null;
    }
  })();

  return _mysqlProbePromise;
}

export async function mysqlQuery<T extends RowDataPacket[] = RowDataPacket[]>(
  sqlText: string,
  params: unknown[] = []
): Promise<T> {
  const pool = getMysqlPool();
  const [rows] = await pool.execute<T>(sqlText, params as any[]);
  return rows;
}

export async function mysqlExecute(
  sqlText: string,
  params: unknown[] = []
): Promise<ResultSetHeader> {
  const pool = getMysqlPool();
  const [result] = await pool.execute<ResultSetHeader>(sqlText, params as any[]);
  return result;
}

export async function withMysqlTransaction<T>(
  fn: (conn: PoolConnection) => Promise<T>
): Promise<T> {
  const pool = getMysqlPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function checkMysqlHealth(): Promise<{ ok: boolean; driver: 'mysql' }> {
  const pool = getMysqlPool();
  await pool.query('SELECT 1 AS ok');
  return { ok: true, driver: 'mysql' };
}
