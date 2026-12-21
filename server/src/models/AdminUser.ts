import { model, models, Schema } from 'mongoose';

const adminUserSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  lastLoginAt: { type: Date, default: null },
  failedLoginCount: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null },
}, { timestamps: true });

export const AdminUser = models.AdminUser || model('AdminUser', adminUserSchema);