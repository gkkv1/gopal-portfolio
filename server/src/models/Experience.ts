import { model, models, Schema } from 'mongoose';

const linkSchema = new Schema({ label: String, href: String }, { _id: false });
const experienceSchema = new Schema({
  organization: { type: String, required: true, trim: true },
  title: { type: String, required: true, trim: true },
  startDate: { type: String, default: '' },
  endDate: { type: String, default: null },
  isCurrent: { type: Boolean, default: false },
  description: { type: String, default: '' },
  responsibilities: { type: [String], default: [] },
  technologies: { type: [String], default: [] },
  achievements: { type: [String], default: [] },
  projectLinks: { type: [linkSchema], default: [] },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  order: { type: Number, default: 0, index: true },
}, { timestamps: true });
experienceSchema.index({ status: 1, order: 1 });

export const Experience = models.Experience || model('Experience', experienceSchema);