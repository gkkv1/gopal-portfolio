import { model, models, Schema } from 'mongoose';

const highlightSchema = new Schema({ title: { type: String, required: true }, text: { type: String, required: true } }, { _id: false });
const ctaSchema = new Schema({ label: { type: String, required: true }, href: { type: String, required: true } }, { _id: false });

const portfolioContentSchema = new Schema({
  key: { type: String, default: 'primary', unique: true },
  hero: {
    greeting: { type: String, default: 'Hello, I am' },
    name: { type: String, default: '[Your Name]' },
    headline: { type: String, default: '[Professional headline]' },
    intro: { type: String, default: '[Introduction placeholder]' },
    roles: { type: [String], default: [] },
    ctaPrimary: { type: ctaSchema, default: () => ({ label: 'Explore My Work', href: '#projects' }) },
    ctaSecondary: { type: ctaSchema, default: () => ({ label: 'View Resume', href: '#resume' }) },
    portraitUrl: { type: String, default: '' },
    portraitAlt: { type: String, default: '' },
  },
  about: {
    intro: { type: String, default: '[About introduction placeholder]' },
    philosophy: { type: String, default: '[Engineering philosophy placeholder]' },
    interests: { type: [String], default: [] },
    highlights: { type: [highlightSchema], default: [] },
    imageUrl: { type: String, default: '' },
    imageAlt: { type: String, default: '' },
  },
}, { timestamps: true, minimize: false });

export const PortfolioContent = models.PortfolioContent || model('PortfolioContent', portfolioContentSchema);