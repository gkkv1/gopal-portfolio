import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { CSRF_COOKIE, cookieOptions } from './auth';

export function issueCsrfToken(res: Response) {
  const token = randomBytes(32).toString('hex');
  res.cookie(CSRF_COOKIE, token, { ...cookieOptions(), httpOnly: false, maxAge: 8 * 60 * 60 * 1000 });
  return token;
}

export function requireCsrf(req: Request, res: Response, next: NextFunction) {
  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get('x-csrf-token');
  if (!cookieToken || !headerToken) {
    return res.status(403).json({ error: { code: 'CSRF_INVALID', message: 'Security token missing or invalid. Refresh and try again.' } });
  }
  const cookieBytes = Buffer.from(cookieToken);
  const headerBytes = Buffer.from(headerToken);
  if (cookieBytes.length !== headerBytes.length) {
    return res.status(403).json({ error: { code: 'CSRF_INVALID', message: 'Security token missing or invalid. Refresh and try again.' } });
  }
  const valid = timingSafeEqual(cookieBytes, headerBytes);
  if (!valid) return res.status(403).json({ error: { code: 'CSRF_INVALID', message: 'Security token missing or invalid. Refresh and try again.' } });
  return next();
}