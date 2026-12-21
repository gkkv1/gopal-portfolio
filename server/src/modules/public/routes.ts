import { Router } from 'express';
import { Achievement } from '../../models/Achievement';
import { Experience } from '../../models/Experience';
import { LabItem } from '../../models/LabItem';
import { PortfolioContent } from '../../models/PortfolioContent';
import { Project } from '../../models/Project';
import { Resume } from '../../models/Resume';
import { SiteSettings } from '../../models/SiteSettings';
import { SkillCategory } from '../../models/SkillCategory';
import { storageService } from '../../services/storage/StorageService';

export const publicRouter = Router();

publicRouter.get('/site', async (_req, res, next) => {
  try {
    const [settings, content] = await Promise.all([
      SiteSettings.findOne({ key: 'primary' }).lean(),
      PortfolioContent.findOne({ key: 'primary' }).lean(),
    ]);
    if (!settings || !content) {
      return res.status(503).json({ error: { code: 'CONTENT_NOT_INITIALIZED', message: 'Portfolio content is not initialized yet.' } });
    }

    return res.json({
      logoText: settings.logoText,
      navCta: settings.navCta,
      sections: settings.sections,
      seo: settings.seo,
      contact: settings.contact,
      hero: content.hero,
      about: content.about,
    });
  } catch (error) { return next(error); }
});

async function streamActiveResume(res: import('express').Response, disposition: 'inline' | 'attachment') {
  const row = await Resume.findOne({ isActive: true }).sort({ uploadedAt: -1 }).lean();
  if (!row) return res.status(404).json({ error: { code: 'RESUME_NOT_FOUND', message: 'No resume is currently published.' } });
  const buffer = await storageService.readPdf(row.storageKey, row.storageDriver);
  const fallback = row.filename.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Length': String(buffer.length),
    'Content-Disposition': `${disposition}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(row.filename)}`,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'public, max-age=300',
  });
  return res.send(buffer);
}

publicRouter.get('/resume/preview', async (_req, res, next) => {
  try { return await streamActiveResume(res, 'inline'); }
  catch (error) { return next(error); }
});

publicRouter.get('/resume/download', async (_req, res, next) => {
  try { return await streamActiveResume(res, 'attachment'); }
  catch (error) { return next(error); }
});

publicRouter.get('/content', async (_req, res, next) => {
  try {
    const content = await PortfolioContent.findOne({ key: 'primary' }).lean();
    if (!content) return res.status(404).json({ error: { code: 'CONTENT_NOT_FOUND', message: 'Portfolio content not found.' } });
    return res.json({ hero: content.hero, about: content.about });
  } catch (error) { return next(error); }
});

publicRouter.get('/experience', async (_req, res, next) => {
  try {
    const rows = await Experience.find({ status: 'published' }).sort({ order: 1, _id: 1 }).lean();
    return res.json(rows.map((row) => ({
      id: String(row._id), organization: row.organization, title: row.title,
      startDate: row.startDate, endDate: row.endDate, isCurrent: row.isCurrent,
      description: row.description, responsibilities: row.responsibilities,
      technologies: row.technologies, achievements: row.achievements, projectLinks: row.projectLinks,
    })));
  } catch (error) { return next(error); }
});

publicRouter.get('/projects', async (_req, res, next) => {
  try {
    const rows = await Project.find({ status: 'published' }).sort({ order: 1, _id: 1 }).lean();
    return res.json(rows.map((row) => ({
      id: String(row._id), slug: row.slug, name: row.name, tagline: row.tagline,
      description: row.description, coverUrl: row.coverUrl, coverAlt: row.coverAlt,
      technologies: row.technologies, features: row.features, challenges: row.challenges,
      solutions: row.solutions, outcomes: row.outcomes, githubUrl: row.githubUrl,
      liveUrl: row.liveUrl, featured: row.featured,
    })));
  } catch (error) { return next(error); }
});

publicRouter.get('/projects/:slug', async (req, res, next) => {
  try {
    const row = await Project.findOne({ slug: req.params.slug, status: 'published' }).lean();
    if (!row) return res.status(404).json({ error: { code: 'PROJECT_NOT_FOUND', message: 'Project not found.' } });
    return res.json({
      id: String(row._id), slug: row.slug, name: row.name, tagline: row.tagline,
      description: row.description, coverUrl: row.coverUrl, coverAlt: row.coverAlt,
      technologies: row.technologies, features: row.features, challenges: row.challenges,
      solutions: row.solutions, outcomes: row.outcomes, githubUrl: row.githubUrl,
      liveUrl: row.liveUrl, featured: row.featured,
    });
  } catch (error) { return next(error); }
});

publicRouter.get('/skills', async (_req, res, next) => {
  try {
    const rows = await SkillCategory.find({ status: 'published', visible: true }).sort({ order: 1, _id: 1 }).lean();
    return res.json(rows.map((row) => ({
      id: String(row._id), name: row.name,
      items: (row.items as Array<{ visible: boolean; name: string }>).filter((item) => item.visible).map((item) => ({ name: item.name })),
    })));
  } catch (error) { return next(error); }
});

publicRouter.get('/achievements', async (_req, res, next) => {
  try {
    const rows = await Achievement.find({ status: 'published' }).sort({ order: 1, _id: 1 }).lean();
    return res.json(rows.map((row) => ({
      id: String(row._id), title: row.title, issuer: row.issuer, date: row.date,
      kind: row.kind, description: row.description, assetUrl: row.assetUrl,
    })));
  } catch (error) { return next(error); }
});

publicRouter.get('/lab', async (_req, res, next) => {
  try {
    const rows = await LabItem.find({ status: 'published' }).sort({ order: 1, _id: 1 }).lean();
    return res.json(rows.map((row) => ({
      id: String(row._id), title: row.title, category: row.category,
      description: row.description, technologies: row.technologies, href: row.href,
    })));
  } catch (error) { return next(error); }
});

publicRouter.get('/resume', async (_req, res, next) => {
  try {
    const row = await Resume.findOne({ isActive: true }).sort({ uploadedAt: -1 }).lean();
    if (!row) return res.json({ available: false });
    return res.json({
      available: true,
      filename: row.filename,
      updatedAt: row.uploadedAt.toISOString(),
      previewUrl: '/api/public/resume/preview',
      downloadUrl: '/api/public/resume/download',
    });
  } catch (error) { return next(error); }
});