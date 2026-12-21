import { model, models, Schema } from 'mongoose';

const achievementSchema = new Schema({
  title: { type: String, required: true },
  issuer: { type: String, default: '' },
  date: { type: String, default: '' },
  kind: { type: String, enum: ['award', 'certification'], default: 'certification' },
  description: { type: String, default: '' },
  assetUrl: { type: String, default: '' },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  order: { type: Number, default: 0, index: true },
}, { timestamps: true });
achievementSchema.index({ status: 1, order: 1 });

export const Achievement = models.Achievement || model('Achievement', achievementSchema);