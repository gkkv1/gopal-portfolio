import { model, models, Schema } from 'mongoose';

const projectSchema = new Schema({
  slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  tagline: { type: String, default: '' },
  description: { type: String, default: '' },
  coverUrl: { type: String, default: '' },
  coverAlt: { type: String, default: '' },
  technologies: { type: [String], default: [] },
  features: { type: [String], default: [] },
  challenges: { type: [String], default: [] },
  solutions: { type: [String], default: [] },
  outcomes: { type: [String], default: [] },
  githubUrl: { type: String, default: '' },
  liveUrl: { type: String, default: '' },
  featured: { type: Boolean, default: false },
  status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
  order: { type: Number, default: 0, index: true },
}, { timestamps: true });
projectSchema.index({ status: 1, order: 1 });

export const Project = models.Project || model('Project', projectSchema);