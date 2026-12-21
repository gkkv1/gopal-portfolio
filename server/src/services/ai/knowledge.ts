import { Achievement } from '../../models/Achievement';
import { Experience } from '../../models/Experience';
import { LabItem } from '../../models/LabItem';
import { PortfolioContent } from '../../models/PortfolioContent';
import { Project } from '../../models/Project';
import { Resume } from '../../models/Resume';
import { SiteSettings } from '../../models/SiteSettings';
import { SkillCategory } from '../../models/SkillCategory';

type Passage = { source: string; text: string };
const clean = (value: unknown): string => Array.isArray(value) ? value.map(clean).join(' ') : value && typeof value === 'object' ? Object.values(value as Record<string, unknown>).map(clean).join(' ') : String(value ?? '');
const words = (value: string) => value.toLowerCase().match(/[a-z0-9+#.]{2,}/g) ?? [];

export async function retrieveKnowledge(query: string): Promise<Passage[]> {
  const [content, settings, experience, projects, skills, achievements, lab, resumes] = await Promise.all([
    PortfolioContent.findOne({ key: 'primary' }).lean(), SiteSettings.findOne({ key: 'primary' }).lean(),
    Experience.find({ status: 'published' }).sort({ order: 1 }).lean(), Project.find({ status: 'published' }).sort({ order: 1 }).lean(),
    SkillCategory.find({ status: 'published', visible: true }).sort({ order: 1 }).lean(),
    Achievement.find({ status: 'published' }).sort({ order: 1 }).lean(), LabItem.find({ status: 'published' }).sort({ order: 1 }).lean(),
    Resume.find({ isActive: true, knowledgeApproved: true }).select('+extractedText').lean(),
  ]);
  const passages: Passage[] = [];
  if (content) passages.push({ source: 'Profile', text: clean({ hero: content.hero, about: content.about }) });
  if (settings) passages.push({ source: 'Contact and public links', text: clean({ email: settings.contact?.email, socials: settings.contact?.socialLinks }) });
  experience.forEach((row) => passages.push({ source: `Experience: ${row.title} at ${row.organization}`, text: clean({ organization: row.organization, title: row.title, startDate: row.startDate, endDate: row.endDate, isCurrent: row.isCurrent, description: row.description, responsibilities: row.responsibilities, technologies: row.technologies, achievements: row.achievements }) }));
  projects.forEach((row) => passages.push({ source: `Project: ${row.name}`, text: clean({ name: row.name, tagline: row.tagline, description: row.description, technologies: row.technologies, features: row.features, outcomes: row.outcomes, githubUrl: row.githubUrl, liveUrl: row.liveUrl }) }));
  skills.forEach((row) => passages.push({ source: `Skills: ${row.name}`, text: clean({ name: row.name, items: (row.items as Array<{ visible?: boolean; name: string }>).filter((item) => item.visible).map((item) => item.name) }) }));
  achievements.forEach((row) => passages.push({ source: `Achievement: ${row.title}`, text: clean({ title: row.title, issuer: row.issuer, date: row.date, kind: row.kind, description: row.description }) }));
  lab.forEach((row) => passages.push({ source: `Lab: ${row.title}`, text: clean({ title: row.title, category: row.category, description: row.description, technologies: row.technologies, href: row.href }) }));
  resumes.forEach((row) => { if (row.extractedText?.trim()) passages.push({ source: `Approved CV: ${row.filename}`, text: row.extractedText.slice(0, 20000) }); });

  const terms = [...new Set(words(query))];
  return passages.map((passage) => {
    const tokens = words(`${passage.source} ${passage.text}`);
    const counts = new Map<string, number>();
    tokens.forEach((token) => counts.set(token, (counts.get(token) ?? 0) + 1));
    const score = terms.reduce((total, term) => total + Math.min(counts.get(term) ?? 0, 3), 0);
    return { ...passage, score };
  }).filter((passage) => passage.score > 0).sort((a, b) => b.score - a.score).slice(0, 6).map(({ source, text }) => ({ source, text: text.slice(0, 3500) }));
}