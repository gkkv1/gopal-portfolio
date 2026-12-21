import { model, models, Schema } from 'mongoose';

const sectionSchema = new Schema({
  id: { type: String, required: true },
  label: { type: String, required: true },
  enabled: { type: Boolean, default: true },
  inNav: { type: Boolean, default: true },
}, { _id: false });

const socialSchema = new Schema({
  label: { type: String, required: true },
  url: { type: String, default: '' },
  kind: { type: String, enum: ['linkedin', 'github', 'website', 'other'], required: true },
}, { _id: false });

const siteSettingsSchema = new Schema({
  key: { type: String, default: 'primary', unique: true },
  logoText: { type: String, default: '' },
  navCta: { label: { type: String, default: "Let's Talk" }, href: { type: String, default: '#contact' } },
  sections: { type: [sectionSchema], default: [] },
  seo: {
    title: { type: String, default: '[Your Name] — Portfolio' },
    description: { type: String, default: '[Portfolio description placeholder]' },
    imageUrl: { type: String, default: '' },
  },
  contact: {
    eyebrow: { type: String, default: '[Contact section label]' },
    title: { type: String, default: '[Contact headline placeholder]' },
    body: { type: String, default: '[Contact introduction placeholder]' },
    email: { type: String, default: '' },
    formTitle: { type: String, default: '[Contact form heading]' },
    submitLabel: { type: String, default: 'Send message' },
    successMessage: { type: String, default: '[Confirmation message]' },
    socialLinks: { type: [socialSchema], default: [] },
  },
}, { timestamps: true, minimize: false });

export const SiteSettings = models.SiteSettings || model('SiteSettings', siteSettingsSchema);