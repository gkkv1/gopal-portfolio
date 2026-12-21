import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { env } from '../../config/env';
import { AdminUser } from '../../models/AdminUser';
import { AUTH_COOKIE, cookieOptions, requireAdmin, signAdminToken } from '../../middleware/auth';
import { issueCsrfToken } from '../../middleware/csrf';

export const authRouter = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: { code: 'LOGIN_RATE_LIMITED', message: 'Too many sign-in attempts. Try again in 15 minutes.' } } });
const loginSchema = z.object({ email: z.string().email().max(160), password: z.string().min(1).max(200) });
const dummyHash = bcrypt.hashSync('constant-time-placeholder-password', 12);

authRouter.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const admin = await AdminUser.findOne({ email: email.toLowerCase() }).select('+passwordHash email failedLoginCount lockUntil');
    const now = new Date();
    if (admin?.lockUntil && admin.lockUntil > now) {
      await bcrypt.compare(password, admin.passwordHash);
      return res.status(423).json({ error: { code: 'ACCOUNT_LOCKED', message: 'Sign-in is temporarily locked. Try again later.' } });
    }
    const passwordMatches = await bcrypt.compare(password, admin?.passwordHash ?? dummyHash);
    if (!admin || !passwordMatches) {
      if (admin) {
        admin.failedLoginCount += 1;
        if (admin.failedLoginCount >= 5) {
          admin.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
          admin.failedLoginCount = 0;
        }
        await admin.save();
      }
      return res.status(401).json({ error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect.' } });
    }
    if (!env.JWT_SECRET) return res.status(503).json({ error: { code: 'AUTH_NOT_CONFIGURED', message: 'Admin authentication is not configured on this server.' } });
    admin.failedLoginCount = 0;
    admin.lockUntil = null;
    admin.lastLoginAt = now;
    await admin.save();
    res.cookie(AUTH_COOKIE, signAdminToken(String(admin._id)), { ...cookieOptions(), maxAge: 8 * 60 * 60 * 1000 });
    const csrfToken = issueCsrfToken(res);
    return res.json({ admin: { email: admin.email }, csrfToken });
  } catch (error) { return next(error); }
});

authRouter.get('/me', requireAdmin, (req, res) => {
  const csrfToken = req.cookies?.['portfolio_csrf'] || issueCsrfToken(res);
  return res.json({ admin: res.locals.admin, csrfToken });
});

authRouter.post('/logout', requireAdmin, (req, res) => {
  res.clearCookie(AUTH_COOKIE, cookieOptions());
  res.clearCookie('portfolio_csrf', { ...cookieOptions(), httpOnly: false });
  return res.json({ message: 'Signed out.' });
});