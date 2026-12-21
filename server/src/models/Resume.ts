import { model, models, Schema } from 'mongoose';

const resumeSchema = new Schema({
  version: { type: Number, required: true },
  filename: { type: String, required: true },
  storageKey: { type: String, required: true },
  mimeType: { type: String, required: true, default: 'application/pdf' },
  size: { type: Number, required: true },
  sha256: { type: String, required: true },
  storageDriver: { type: String, enum: ['local', 'cloudinary'], required: true, default: 'local' },
  extractedText: { type: String, default: '', select: false },
  extractionError: { type: String, default: '' },
  isActive: { type: Boolean, default: false },
  uploadedAt: { type: Date, default: Date.now },
  extractionStatus: { type: String, enum: ['pending', 'ok', 'failed'], default: 'pending' },
  knowledgeApproved: { type: Boolean, default: false, index: true },
}, { timestamps: true });
resumeSchema.index({ isActive: 1 }, { unique: true, partialFilterExpression: { isActive: true } });

export const Resume = models.Resume || model('Resume', resumeSchema);