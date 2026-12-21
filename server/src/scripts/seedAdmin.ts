import bcrypt from 'bcryptjs';
import { connectDb, disconnectDb } from '../config/db';
import { env } from '../config/env';
import { AdminUser } from '../models/AdminUser';

async function seedAdmin() {
  if (!env.ADMIN_SEED_EMAIL || !env.ADMIN_SEED_PASSWORD) {
    throw new Error('Set ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD in the root .env before running npm run seed:admin.');
  }
  if (!env.JWT_SECRET) throw new Error('Set a random JWT_SECRET of at least 32 characters before enabling admin authentication.');
  await connectDb();
  await AdminUser.createIndexes();
  const email = env.ADMIN_SEED_EMAIL.toLowerCase();
  const passwordHash = await bcrypt.hash(env.ADMIN_SEED_PASSWORD, 12);
  await AdminUser.updateOne(
    { email },
    { $setOnInsert: { email, passwordHash, failedLoginCount: 0, lockUntil: null } },
    { upsert: true },
  );
  console.log(`Admin account ensured for ${email}. Existing password was not changed.`);
}

seedAdmin().catch((error) => {
  console.error('Admin seed failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
}).finally(async () => {
  await disconnectDb();
});