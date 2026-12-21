import { model, models, Schema } from 'mongoose';

const labItemSchema = new Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, default: '' },
  technologies: { type: [String], default: [] },
  href: { type: String, default: '' },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  order: { type: Number, default: 0, index: true },
}, { timestamps: true });
labItemSchema.index({ status: 1, order: 1 });

export const LabItem = models.LabItem || model('LabItem', labItemSchema);