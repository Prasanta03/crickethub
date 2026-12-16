import type { NextFunction, Request, Response } from 'express';
import { ENV } from '../config/env.js';
import { getAdminUserById } from '../services/adminUser.service.js';
import { verifyToken } from '../utils/crypto.js';

export interface AuthenticatedRequest extends Request {
  adminUser?: {
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
  };
}

export async function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const payload = verifyToken(token, ENV.jwtSecret);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session token' });
    return;
  }

  const user = await getAdminUserById(payload.sub);
  if (!user) {
    res.status(401).json({ error: 'Admin account not found or disabled' });
    return;
  }

  req.adminUser = user;
  next();
}

export function requireAdminRoles(...allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const role = req.adminUser?.role;
    if (!role || !allowedRoles.includes(role)) {
      res.status(403).json({ error: `Forbidden: requires ${allowedRoles.join(' or ')} role` });
      return;
    }
    next();
  };
}
