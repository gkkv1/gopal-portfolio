import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/errorHandler';
import { publicRouter } from './modules/public/routes';
import { contactRouter } from './modules/contact/routes';
import { authRouter } from './modules/auth/routes';
import { adminRouter } from './modules/admin/routes';
import { assistantRouter } from './modules/assistant/routes';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  // Needed for correct client IPs (rate limiting) behind Render/Railway/Vercel proxies.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());

  app.use(
    '/api',
    rateLimit({
      windowMs: 60_000,
      limit: 120,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
    }),
  );

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.use('/api/public', publicRouter);
  app.use('/api/contact', contactRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/assistant', assistantRouter);

  // Feature routers are mounted here as modules are built:
  // /api/public, /api/auth, /api/admin, /api/contact, /api/assistant

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
