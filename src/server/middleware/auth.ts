import type { Request, Response, NextFunction } from 'express';
import { config } from '../config.js';
import { getDb } from '../db/index.js';
import { sha256, verifyJwt } from '../services/authService.js';
import type { UserRole } from '../../shared/types.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    role: UserRole;
    sessionId: string;
  };
}

function extractToken(req: Request): string | null {
  const cookieToken = (req as Request & { cookies?: Record<string, string> }).cookies?.[
    config.cookieName
  ];
  if (cookieToken && typeof cookieToken === 'string') return cookieToken;
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = extractToken(req);
    if (!token) {
      next();
      return;
    }
    const payload = verifyJwt(token);
    if (!payload) {
      next();
      return;
    }
    const db = await getDb();
    const session = await db.queryOne<{ id: string; revoked_at: string | null; expires_at: string }>(
      `SELECT id, revoked_at, expires_at FROM user_sessions WHERE id = ? AND token_hash = ?`,
      [payload.sid, sha256(token)]
    );
    if (!session || session.revoked_at || new Date(session.expires_at).getTime() < Date.now()) {
      next();
      return;
    }
    req.user = { id: payload.sub, role: payload.role, sessionId: payload.sid };
    next();
  } catch {
    next();
  }
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  await optionalAuth(req, res, () => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }
    next();
  });
}

export function requireRole(role: UserRole) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    await requireAuth(req, res, () => {
      if (!req.user || req.user.role !== role) {
        res.status(403).json({ error: 'Forbidden: insufficient permissions.' });
        return;
      }
      next();
    });
  };
}
