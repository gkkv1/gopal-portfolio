// Shapes of the public content the site renders. In Phase 3 these are served by
// GET /api/public/* and validated against the server's zod schemas.

export interface SectionConfig {
  id: string;
  label: string;
  enabled: boolean;
  /** Whether this section appears in the top navigation. */
  inNav: boolean;
}

export interface SocialLink {
  label: string;
  url: string;
  kind: 'linkedin' | 'github' | 'website' | 'other';
}

export interface ContactContent {
  eyebrow: string;
  title: string;
  body: string;
  email: string;
  formTitle: string;
  submitLabel: string;
  successMessage: string;
  socialLinks: SocialLink[];
}

export interface LabItem {
  id: string;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  href?: string;
}

export interface ResumeInfo {
  available: boolean;
  filename?: string;
  updatedAt?: string;
  previewUrl?: string;
  downloadUrl?: string;
}

export interface SeoContent {
  title: string;
  description: string;
  imageUrl?: string;
}

export interface CtaLink {
  label: string;
  href: string;
}

export interface HeroContent {
  greeting: string;
  name: string;
  headline: string;
  intro: string;
  roles: string[];
  ctaPrimary: CtaLink;
  ctaSecondary: CtaLink;
  /** Empty until the owner uploads a portrait; the UI shows a labelled slot. */
  portraitUrl?: string;
  portraitAlt?: string;
}

export interface Highlight {
  title: string;
  text: string;
}

export interface AboutContent {
  intro: string;
  philosophy: string;
  interests: string[];
  highlights: Highlight[];
  imageUrl?: string;
  imageAlt?: string;
}

export interface SiteContent {
  logoText: string;
  navCta: CtaLink;
  /** Ordered; the order here is the order on the page. */
  sections: SectionConfig[];
  hero: HeroContent;
  about: AboutContent;
  contact: ContactContent;
  seo?: SeoContent;
}

export interface ExperienceEntry {
  id: string;
  organization: string;
  title: string;
  /** "YYYY-MM". Empty while the entry is still placeholder content. */
  startDate: string;
  endDate: string | null;
  isCurrent: boolean;
  description: string;
  responsibilities: string[];
  technologies: string[];
  achievements: string[];
  projectLinks: CtaLink[];
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  /** Empty until a cover image is uploaded; the UI draws a labelled slot. */
  coverUrl?: string;
  coverAlt?: string;
  technologies: string[];
  features: string[];
  challenges: string[];
  solutions: string[];
  outcomes: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured: boolean;
}

export interface SkillItem {
  name: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  items: SkillItem[];
}
