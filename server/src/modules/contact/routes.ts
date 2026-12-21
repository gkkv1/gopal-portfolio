import { createHash } from 'node:crypto';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { env } from '../../config/env';
import { ContactMessage } from '../../models/ContactMessage';

export const contactRouter = Router();

const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.email().max(160),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(500).optional().default(''),
  startedAt: z.number().int().positive(),
});

contactRouter.post('/', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (_req, res) => res.status(429).json({ error: { code: 'RATE_LIMITED', message: 'Too many messages. Please try again later.' } }),
}), async (req, res, next) => {
  try {
    const input = contactSchema.parse(req.body);
    // Honeypot submissions receive the same generic success as real submissions.
    if (input.website) return res.status(202).json({ message: 'Message received.' });
    if (Date.now() - input.startedAt < 2500 || input.startedAt > Date.now()) {
      return res.status(400).json({ error: { code: 'FORM_SUBMITTED_TOO_QUICKLY', message: 'Please take a moment before submitting.' } });
    }

    const ipHash = createHash('sha256').update(`${env.JWT_SECRET ?? 'development-ip-salt'}:${req.ip ?? 'unknown'}`).digest('hex');
    await ContactMessage.create({
      name: input.name,
      email: input.email,
      message: input.message,
      ipHash,
      userAgent: String(req.get('user-agent') ?? '').slice(0, 300),
    });
    return res.status(201).json({ message: 'Message received.' });
  } catch (error) { return next(error); }
});