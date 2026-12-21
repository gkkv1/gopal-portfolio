import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AdminUser } from '../models/AdminUser';

export const AUTH_COOKIE = 'portfolio_session';
export const CSRF_COOKIE = 'portfolio_csrf';

export function cookieOptions() {
  return { httpOnly: true, secure: env.COOKIE_SECURE, sameSite: 'lax' as const, path: '/' };
}

export function signAdminToken(adminId: string) {
  if (!env.JWT_SECRET) throw new Error('JWT_SECRET must be configured before admin authentication can be used.');
  return jwt.sign({ sub: adminId, role: 'admin' }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
}

export async function requireAdmin(_req: Request, res: Response, next: NextFunction) {
  try {
    const token = _req.cookies?.[AUTH_COOKIE];
    if (!token || !env.JWT_SECRET) return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Please sign in.' } });
    const payload = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;
    if (payload.role !== 'admin' || typeof payload.sub !== 'string') {
      return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Please sign in.' } });
    }
    const admin = await AdminUser.findById(payload.sub).select('_id email').lean();
    if (!admin) return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Please sign in.' } });
    res.locals.admin = { id: String(admin._id), email: admin.email };
    return next();
  } catch {
    return res.status(401).json({ error: { code: 'UNAUTHENTICATED', message: 'Your session has expired. Please sign in again.' } });
  }
}