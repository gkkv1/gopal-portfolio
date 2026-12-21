import type {
  ExperienceEntry,
  LabItem,
  Project,
  ResumeInfo,
  SiteContent,
  SkillCategory,
} from './types';

// Clearly-marked placeholder content used until the real API is connected (Phase 3)
// and the owner supplies real information through the admin dashboard.
// Nothing here is a claim about the owner's career.
export const placeholderSite: SiteContent = {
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
  hero: {
    greeting: 'Hello, I am',
    name: '[Your Name]',
    headline: '[Professional headline: edit in the admin dashboard]',
    intro:
      '[Short introduction placeholder. Replace this text from the admin dashboard once your profile content is ready.]',
    roles: ['[Role one]', '[Role two]', '[Role three]'],
    ctaPrimary: { label: 'Explore My Work', href: '#projects' },
    ctaSecondary: { label: 'View Resume', href: '#resume' },
  },
  about: {
    intro: '[Professional introduction placeholder. Two or three sentences about who you are and what you do.]',
    philosophy:
      '[Engineering philosophy placeholder. Describe how you approach building software and solving problems.]',
    interests: ['[Area of interest one]', '[Area of interest two]', '[Area of interest three]'],
    highlights: [
      { title: '[Highlight title]', text: '[Short description of a selected professional highlight.]' },
      { title: '[Highlight title]', text: '[Short description of a selected professional highlight.]' },
      { title: '[Highlight title]', text: '[Short description of a selected professional highlight.]' },
    ],
  },
  contact: {
    eyebrow: '[Contact section label]',
    title: '[Contact headline placeholder]',
    body: '[A short invitation to discuss opportunities, collaborations or interesting ideas.]',
    email: '',
    formTitle: '[Contact form heading]',
    submitLabel: 'Send message',
    successMessage: '[Confirmation message configured by the portfolio owner.]',
    socialLinks: [
      { label: '[Professional network]', url: '', kind: 'linkedin' },
      { label: '[Code profile]', url: '', kind: 'github' },
      { label: '[Personal website]', url: '', kind: 'website' },
    ],
  },
  seo: {
    title: '[Your Name] — Portfolio',
    description: '[A short, owner-approved description of this professional portfolio.]',
  },
};

export const placeholderLabItems: LabItem[] = [
  {
    id: 'placeholder-lab-1',
    title: '[Experiment or prototype name]',
    category: '[RAG / Retrieval]',
    description: '[Describe an experiment, the problem explored and what was learned.]',
    technologies: ['[Technology]', '[Technology]'],
  },
  {
    id: 'placeholder-lab-2',
    title: '[Experiment or prototype name]',
    category: '[Agentic systems]',
    description: '[Describe an experiment, the problem explored and what was learned.]',
    technologies: ['[Technology]', '[Technology]'],
  },
  {
    id: 'placeholder-lab-3',
    title: '[Experiment or prototype name]',
    category: '[Voice AI]',
    description: '[Describe an experiment, the problem explored and what was learned.]',
    technologies: ['[Technology]', '[Technology]'],
  },
];

export const placeholderResume: ResumeInfo = {
  available: false,
};

export const placeholderExperience: ExperienceEntry[] = [
  {
    id: 'placeholder-1',
    organization: '[Organization]',
    title: '[Job title]',
    startDate: '',
    endDate: null,
    isCurrent: true,
    description: '[Role description placeholder. Summarise the scope of the role.]',
    responsibilities: ['[Responsibility placeholder]', '[Responsibility placeholder]'],
    technologies: ['[Technology]', '[Technology]', '[Technology]'],
    achievements: ['[Achievement placeholder]'],
    projectLinks: [],
  },
  {
    id: 'placeholder-2',
    organization: '[Organization]',
    title: '[Job title]',
    startDate: '',
    endDate: '',
    isCurrent: false,
    description: '[Role description placeholder. Summarise the scope of the role.]',
    responsibilities: ['[Responsibility placeholder]'],
    technologies: ['[Technology]', '[Technology]'],
    achievements: [],
    projectLinks: [],
  },
];

const placeholderProject = (n: number, featured: boolean): Project => ({
  id: `placeholder-project-${n}`,
  slug: `placeholder-project-${n}`,
  name: '[Project name]',
  tagline: '[One-line project introduction placeholder.]',
  description: '[Project description placeholder. Explain what the project is, who it is for and why it exists.]',
  technologies: ['[Technology]', '[Technology]', '[Technology]'],
  features: ['[Key feature placeholder]', '[Key feature placeholder]'],
  challenges: ['[Engineering challenge placeholder]'],
  solutions: ['[Solution placeholder]'],
  outcomes: ['[Outcome placeholder. Only add measured results you can verify.]'],
  featured,
});

export const placeholderProjects: Project[] = [
  placeholderProject(1, true),
  placeholderProject(2, true),
  placeholderProject(3, false),
];

// Category names follow the brief; items are placeholders until the owner fills them in.
export const placeholderSkills: SkillCategory[] = [
  'Frontend Engineering',
  'Backend Development',
  'Generative AI',
  'Databases',
  'Cloud and DevOps',
  'Developer Tools',
].map((name, i) => ({
  id: `placeholder-skill-${i}`,
  name,
  items: [{ name: '[Technology]' }, { name: '[Technology]' }, { name: '[Technology]' }],
}));
