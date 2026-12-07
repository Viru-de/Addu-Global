import 'dotenv/config';
import mysql from 'mysql2/promise';
import type { Pool, PoolConnection, RowDataPacket, ResultSetHeader } from 'mysql2/promise';

declare global {
  var _mysqlPool: Pool | undefined;
}

function getMysqlConfig() {
  const host = (process.env.DB_HOST || process.env.MYSQL_HOST || '').trim();
  const port = Number(process.env.DB_PORT || process.env.MYSQL_PORT || 3306);
  const database = (process.env.DB_NAME || process.env.MYSQL_DATABASE || '').trim();
  const user = (process.env.DB_USER || process.env.MYSQL_USER || '').trim();
  const password = process.env.DB_PASSWORD ?? process.env.MYSQL_PASSWORD ?? '';
  return { host, port, database, user, password };
}

export function isMysqlConfigured(): boolean {
  const cfg = getMysqlConfig();
  return Boolean(cfg.host && cfg.database && cfg.user);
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

export function extractDatabaseError(err: unknown): {
  code?: string;
  message: string;
  detail?: string;
  hint?: string;
} {
  let cur: any = err;
  // Unwrap Drizzle/Node wrapper errors (.cause) to expose underlying pg/mysql2 driver error
  for (let depth = 0; depth < 4 && cur?.cause; depth++) {
    cur = cur.cause;
  }
  const code = typeof cur?.code === 'string' ? cur.code : undefined;
  const message =
    typeof cur?.sqlMessage === 'string'
      ? cur.sqlMessage
      : typeof cur?.message === 'string'
        ? cur.message
        : String(err || 'Unknown database error');
  const detail = typeof cur?.detail === 'string' ? cur.detail : undefined;
  const hint = typeof cur?.hint === 'string' ? cur.hint : undefined;
  return { code, message, detail, hint };
}

let _mysqlProbeResult: boolean | null = null;
let _mysqlProbePromise: Promise<boolean> | null = null;

export function getMysqlPool(): Pool {
  const cfg = getMysqlConfig();
  if (!cfg.host || !cfg.database || !cfg.user) {
    throw new Error(
      'MySQL environment variables (DB_HOST, DB_NAME, DB_USER, DB_PASSWORD) are not configured.'
    );
  }

  if (!global._mysqlPool) {
    global._mysqlPool = mysql.createPool({
      host: cfg.host,
      port: cfg.port,
      database: cfg.database,
      user: cfg.user,
      password: cfg.password,
      connectTimeout: 5000,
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

  const cfg = getMysqlConfig();
  _mysqlProbePromise = (async () => {
    try {
      const pool = getMysqlPool();
      await pool.query('SELECT 1 AS ok');
      _mysqlProbeResult = true;
      return true;
    } catch (err: any) {
      const details = extractDatabaseError(err);
      const isLocalLoopback = cfg.host === 'localhost' || cfg.host === '127.0.0.1';
      if (isPostgresConfigured() && isLocalLoopback) {
        console.warn(
          `[DB] MySQL (${cfg.host}:${cfg.port}) unreachable in sandbox (${details.code || details.message}); using PostgreSQL.`
        );
        _mysqlProbeResult = false;
        return false;
      }
      console.error(
        `[DB] MySQL connection check failed for ${cfg.host}:${cfg.port} (${details.code || 'ERR'}): ${details.message}`
      );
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
