import dotenv from 'dotenv';
import { z } from 'zod';

// Works whether started from the repo root or from /server.
dotenv.config({ path: ['.env', '../.env'] });

const bool = z
  .enum(['true', 'false'])
  .default('false')
  .transform((v) => v === 'true');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  CLIENT_ORIGIN: z.string().url().default('http://localhost:5173'),
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z.preprocess((value) => value === '' ? undefined : value, z.string().min(32, 'JWT_SECRET must be at least 32 characters').optional()),
  JWT_EXPIRES_IN: z.string().default('8h'),
  COOKIE_SECURE: bool,
  ADMIN_SEED_EMAIL: z.preprocess((value) => value === '' ? undefined : value, z.string().email().optional()),
  ADMIN_SEED_PASSWORD: z.preprocess((value) => value === '' ? undefined : value, z.string().min(12).optional()),
  STORAGE_DRIVER: z.enum(['local', 'cloudinary']).default('local'),
  LOCAL_UPLOAD_DIR: z.string().default('./uploads'),
  CLOUDINARY_URL: z.preprocess((value) => value === '' ? undefined : value, z.string().url().optional()),
  AI_PROVIDER: z.enum(['disabled', 'openrouter', 'gemini']).default('disabled'),
  AI_MODEL: z.string().default(''),
  AI_MODEL_ALLOWLIST: z.string().default(''),
  OPENROUTER_API_KEY: z.preprocess((value) => value === '' ? undefined : value, z.string().optional()),
  GEMINI_API_KEY: z.preprocess((value) => value === '' ? undefined : value, z.string().optional()),
  AI_TIMEOUT_MS: z.coerce.number().int().min(3000).max(60000).default(20000),
  AI_MAX_OUTPUT_TOKENS: z.coerce.number().int().min(100).max(1200).default(500),
  CHAT_RATE_LIMIT_PER_MIN: z.coerce.number().int().min(1).max(30).default(8),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
  console.error(`Invalid environment configuration:\n${issues}\nSee .env.example.`);
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';

if (env.STORAGE_DRIVER === 'cloudinary' && !env.CLOUDINARY_URL) {
  console.error('Invalid environment configuration: STORAGE_DRIVER=cloudinary requires CLOUDINARY_URL.');
  process.exit(1);
}
