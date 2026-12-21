import { model, models, Schema } from 'mongoose';

const skillItemSchema = new Schema({
  name: { type: String, required: true },
  icon: { type: String, default: '' },
  visible: { type: Boolean, default: true },
}, { _id: false });

const skillCategorySchema = new Schema({
  name: { type: String, required: true },
  items: { type: [skillItemSchema], default: [] },
  visible: { type: Boolean, default: true },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  order: { type: Number, default: 0, index: true },
}, { timestamps: true });
skillCategorySchema.index({ status: 1, order: 1 });

export const SkillCategory = models.SkillCategory || model('SkillCategory', skillCategorySchema);