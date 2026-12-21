import { connectDb, disconnectDb } from '../config/db';
import { Achievement } from '../models/Achievement';
import { ContactMessage } from '../models/ContactMessage';
import { Experience } from '../models/Experience';
import { LabItem } from '../models/LabItem';
import { PortfolioContent } from '../models/PortfolioContent';
import { Project } from '../models/Project';
import { Resume } from '../models/Resume';
import { SiteSettings } from '../models/SiteSettings';
import { SkillCategory } from '../models/SkillCategory';

async function seedContent() {
  await connectDb();
  await Promise.all([
    SiteSettings.updateOne({ key: 'primary' }, { $setOnInsert: {
      key: 'primary',
      logoText: '',
      navCta: { label: "Let's Talk", href: '#contact' },
      sections: [
        { id: 'home', label: 'Home', enabled: true, inNav: true },
        { id: 'about', label: 'About', enabled: true, inNav: true },
        { id: 'journey', label: 'Journey', enabled: true, inNav: true },
        { id: 'projects', label: 'Projects', enabled: true, inNav: true },
        { id: 'skills', label: 'Skills', enabled: true, inNav: true },
        { id: 'lab', label: 'AI Lab', enabled: true, inNav: false },
        { id: 'resume', label: 'Resume', enabled: true, inNav: true },
        { id: 'contact', label: 'Contact', enabled: true, inNav: true },
      ],
      seo: { title: '[Your Name] — Portfolio', description: '[Portfolio description placeholder]' },
      contact: {
        eyebrow: '[Contact section label]', title: '[Contact headline placeholder]',
        body: '[Contact introduction placeholder]', email: '', formTitle: '[Contact form heading]',
        submitLabel: 'Send message', successMessage: '[Confirmation message]',
        socialLinks: [
          { label: '[Professional network]', url: '', kind: 'linkedin' },
          { label: '[Code profile]', url: '', kind: 'github' },
          { label: '[Personal website]', url: '', kind: 'website' },
        ],
      },
    } }, { upsert: true }),
    PortfolioContent.updateOne({ key: 'primary' }, { $setOnInsert: {
      key: 'primary',
      hero: {
        greeting: 'Hello, I am', name: '[Your Name]', headline: '[Professional headline]',
        intro: '[Introduction placeholder]', roles: ['[Role one]', '[Role two]'],
        ctaPrimary: { label: 'Explore My Work', href: '#projects' },
        ctaSecondary: { label: 'View Resume', href: '#resume' }, portraitUrl: '', portraitAlt: '',
      },
      about: {
        intro: '[About introduction placeholder]', philosophy: '[Engineering philosophy placeholder]',
        interests: ['[Area of interest one]', '[Area of interest two]'],
        highlights: [{ title: '[Highlight title]', text: '[Highlight description]' }], imageUrl: '', imageAlt: '',
      },
    } }, { upsert: true }),
  ]);

  // Draft records give the future CMS editable starter rows without publishing
  // invented profile information to the public API.
  if (await Experience.countDocuments() === 0) {
    await Experience.insertMany([
      { organization: '[Organization]', title: '[Job title]', startDate: '', endDate: null, isCurrent: false, description: '[Role description placeholder]', responsibilities: ['[Responsibility placeholder]'], technologies: ['[Technology]'], achievements: [], projectLinks: [], status: 'draft', order: 0 },
      { organization: '[Organization]', title: '[Job title]', startDate: '', endDate: null, isCurrent: false, description: '[Role description placeholder]', responsibilities: ['[Responsibility placeholder]'], technologies: ['[Technology]'], achievements: [], projectLinks: [], status: 'draft', order: 1 },
    ]);
  }
  if (await Project.countDocuments() === 0) {
    await Project.insertMany([1, 2, 3].map((n) => ({
      slug: `placeholder-project-${n}`, name: '[Project name]', tagline: '[Project tagline placeholder]',
      description: '[Project description placeholder]', technologies: ['[Technology]'],
      features: ['[Feature placeholder]'], challenges: ['[Challenge placeholder]'],
      solutions: ['[Solution placeholder]'], outcomes: ['[Outcome placeholder]'], featured: n < 3,
      status: 'draft', order: n - 1,
    })));
  }
  if (await SkillCategory.countDocuments() === 0) {
    await SkillCategory.insertMany(['Frontend Engineering', 'Backend Development', 'Generative AI', 'Databases', 'Cloud and DevOps', 'Developer Tools'].map((name, order) => ({
      name, items: [{ name: '[Technology]', visible: true }, { name: '[Technology]', visible: true }],
      visible: true, status: 'draft', order,
    })));
  }
  if (await LabItem.countDocuments() === 0) {
    await LabItem.insertMany([
      { title: '[Experiment or prototype name]', category: '[RAG / Retrieval]', description: '[Experiment description placeholder]', technologies: ['[Technology]'], status: 'draft', order: 0 },
      { title: '[Experiment or prototype name]', category: '[Agentic systems]', description: '[Experiment description placeholder]', technologies: ['[Technology]'], status: 'draft', order: 1 },
      { title: '[Experiment or prototype name]', category: '[Voice AI]', description: '[Experiment description placeholder]', technologies: ['[Technology]'], status: 'draft', order: 2 },
    ]);
  }

  // Ensure the declared MongoDB indexes are materialized during initial setup.
  await Promise.all([Achievement, ContactMessage, Experience, LabItem, PortfolioContent, Project, Resume, SiteSettings, SkillCategory].map((Model) => Model.createIndexes()));
  console.log('Portfolio placeholder singletons initialized. Existing content was preserved.');
}

seedContent().catch((error) => {
  console.error('Content seed failed:', error);
  process.exitCode = 1;
}).finally(async () => {
  await disconnectDb();
});