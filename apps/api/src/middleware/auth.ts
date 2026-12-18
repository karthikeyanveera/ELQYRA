import { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { RoleName } from '@elqyra/shared';
import { env } from '../config/env';

export interface AuthPayload {
  sub: string;
  email: string;
  role: RoleName;
  tenantId: string | null;
  departmentId: string | null;
  fullName: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function signAccessToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function signRefreshToken(userId: string): string {
  return jwt.sign({ sub: userId, jti: crypto.randomUUID() }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : (req.cookies?.accessToken as string | undefined);

  if (!token) {
    return res.status(401).json({
      error: 'Authentication required',
      message: 'Please sign in to access this resource.',
    });
  }

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
    req.user = decoded;
    return next();
  } catch {
    return res.status(401).json({
      error: 'Invalid or expired access token',
      message: 'Your session has expired. Please sign in again.',
    });
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ')
    ? authHeader.slice(7)
    : (req.cookies?.accessToken as string | undefined);

  if (token) {
    try {
      req.user = jwt.verify(token, env.JWT_ACCESS_SECRET) as AuthPayload;
    } catch {
      // ignore invalid optional token
    }
  }
  next();
}
