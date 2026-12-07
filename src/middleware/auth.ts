import type { Request, Response, NextFunction } from 'express';
import { verifyAuthToken } from '../lib/auth.ts';
import type { AuthTokenPayload } from '../lib/auth.ts';
import { findUserById } from '../db/store.ts';
import { extractDatabaseError } from '../db/mysql.ts';

export interface AuthUserRecord {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
  permissions?: string[];
  isActive: boolean;
}

export interface AuthRequest extends Request {
  user?: AuthTokenPayload;
  userRecord?: AuthUserRecord;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const payload = verifyAuthToken(token);
    if (!payload) {
      return res.status(401).json({ error: 'Unauthorized: Invalid or expired session token' });
    }

    const userRecord = await findUserById(payload.userId);
    if (!userRecord) {
      return res.status(401).json({ error: 'Unauthorized: Account no longer exists' });
    }
    if (!userRecord.isActive) {
      return res.status(403).json({ error: 'Access suspended for this user account' });
    }

    req.user = payload;
    req.userRecord = {
      id: userRecord.id,
      uid: userRecord.uid,
      email: userRecord.email,
      displayName: userRecord.displayName || '',
      role: userRecord.role,
      permissions: Array.isArray(userRecord.permissions) ? userRecord.permissions : [],
      isActive: userRecord.isActive,
    };
    next();
  } catch (error) {
    console.error('[Auth] Verification error:', extractDatabaseError(error));
    return res.status(401).json({ error: 'Unauthorized: Authentication check failed' });
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const role = req.userRecord?.role;
    if (!role || !allowedRoles.includes(role)) {
      return res.status(403).json({
        error: 'Insufficient permissions for this action',
      });
    }
    next();
  };
};
