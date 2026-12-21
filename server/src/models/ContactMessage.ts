import { model, models, Schema } from 'mongoose';

const contactMessageSchema = new Schema({
  name: { type: String, required: true, maxlength: 80 },
  email: { type: String, required: true, maxlength: 160 },
  message: { type: String, required: true, maxlength: 3000 },
  ipHash: { type: String, required: true },
  userAgent: { type: String, default: '' },
  status: { type: String, enum: ['new', 'read', 'archived'], default: 'new' },
}, { timestamps: true });
contactMessageSchema.index({ createdAt: -1 });

export const ContactMessage = models.ContactMessage || model('ContactMessage', contactMessageSchema);