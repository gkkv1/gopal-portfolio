import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import pdf from 'pdf-parse/lib/pdf-parse.js';
import { z } from 'zod';
import { createHash } from 'node:crypto';
import { requireAdmin } from '../../middleware/auth';
import { requireCsrf } from '../../middleware/csrf';
import { Achievement } from '../../models/Achievement';
import { ContactMessage } from '../../models/ContactMessage';
import { Experience } from '../../models/Experience';
import { LabItem } from '../../models/LabItem';
import { PortfolioContent } from '../../models/PortfolioContent';
import { Project } from '../../models/Project';
import { SiteSettings } from '../../models/SiteSettings';
import { SkillCategory } from '../../models/SkillCategory';
import { Resume } from '../../models/Resume';
import { storageService } from '../../services/storage/StorageService';

export const adminRouter = Router();
adminRouter.use(requireAdmin);
adminRouter.use((req, res, next) => ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? next() : requireCsrf(req, res, next));

const collections = {
  experience: { model: Experience, fields: ['organization', 'title', 'startDate', 'endDate', 'isCurrent', 'description', 'responsibilities', 'technologies', 'achievements', 'projectLinks', 'status', 'order'] },
  projects: { model: Project, fields: ['slug', 'name', 'tagline', 'description', 'coverUrl', 'coverAlt', 'technologies', 'features', 'challenges', 'solutions', 'outcomes', 'githubUrl', 'liveUrl', 'featured', 'status', 'order'] },
  skills: { model: SkillCategory, fields: ['name', 'items', 'visible', 'status', 'order'] },
  achievements: { model: Achievement, fields: ['title', 'issuer', 'date', 'kind', 'description', 'assetUrl', 'status', 'order'] },
  lab: { model: LabItem, fields: ['title', 'category', 'description', 'technologies', 'href', 'status', 'order'] },
} as const;

const resourceSchema = z.enum(['experience', 'projects', 'skills', 'achievements', 'lab']);
const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid record id.');
const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (path.extname(file.originalname).toLowerCase() !== '.pdf' || file.mimetype !== 'application/pdf') {
      callback(new Error('Only PDF files are accepted.'));
      return;
    }
    callback(null, true);
  },
}).single('file');

function handlePdfUpload(req: import('express').Request, res: import('express').Response, next: import('express').NextFunction) {
  pdfUpload(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: { code: 'FILE_TOO_LARGE', message: 'PDF must be 5 MB or smaller.' } });
    }
    return res.status(400).json({ error: { code: 'INVALID_UPLOAD', message: error.message || 'Invalid PDF upload.' } });
  });
}

function safeFilename(value: string) {
  const name = path.basename(value).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 100);
  return name.toLowerCase().endsWith('.pdf') ? name : `${name || 'resume'}.pdf`;
}

function setPdfHeaders(res: import('express').Response, filename: string, disposition: 'inline' | 'attachment', size: number) {
  const fallback = filename.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Length': String(size),
    'Content-Disposition': `${disposition}; filename="${fallback}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'private, no-store',
  });
}
function pickAllowed(resource: keyof typeof collections, input: unknown) {
  const source = z.record(z.string(), z.unknown()).parse(input);
  const allowed = collections[resource].fields as readonly string[];
  return Object.fromEntries(Object.entries(source).filter(([key]) => allowed.includes(key)));
}

adminRouter.get('/overview', async (_req, res, next) => {
  try {
    const [experience, projects, skills, achievements, lab, resumes, messages, unreadMessages] = await Promise.all([
      Experience.countDocuments(), Project.countDocuments(), SkillCategory.countDocuments(), Achievement.countDocuments(),
      LabItem.countDocuments(), Resume.countDocuments(), ContactMessage.countDocuments(), ContactMessage.countDocuments({ status: 'new' }),
    ]);
    return res.json({ counts: { experience, projects, skills, achievements, lab, resumes, messages, unreadMessages } });
  } catch (error) { return next(error); }
});

adminRouter.put('/resumes/:id/knowledge-approval', async (req, res, next) => {
  try {
    const id = idSchema.parse(req.params.id);
    const body = z.object({ approved: z.boolean() }).strict().parse(req.body);
    const resume = await Resume.findByIdAndUpdate(id, { $set: { knowledgeApproved: body.approved } }, { new: true }).lean();
    if (!resume) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Resume version not found.' } });
    return res.json({ resume: { id: String(resume._id), knowledgeApproved: resume.knowledgeApproved } });
  } catch (error) { return next(error); }
});

// Resume manager routes are intentionally declared before the generic collection routes.
adminRouter.get('/resumes', async (_req, res, next) => {
  try {
    const resumes = await Resume.find().select('+extractedText').sort({ version: -1 }).lean();
    return res.json({ resumes: resumes.map(({ storageKey: _storageKey, sha256: _sha256, ...resume }) => resume) });
  } catch (error) { return next(error); }
});

adminRouter.post('/resumes', handlePdfUpload, async (req, res, next) => {
  let stored: Awaited<ReturnType<typeof storageService.putPdf>> | undefined;
  try {
    if (!req.file) return res.status(400).json({ error: { code: 'FILE_REQUIRED', message: 'Choose a PDF file to upload.' } });
    if (req.file.buffer.length < 8 || req.file.buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      return res.status(400).json({ error: { code: 'INVALID_PDF', message: 'The uploaded file does not have a valid PDF signature.' } });
    }
    const filename = safeFilename(req.file.originalname);
    const [version, sha256] = await Promise.all([
      Resume.countDocuments().then((count) => count + 1),
      Promise.resolve(createHash('sha256').update(req.file.buffer).digest('hex')),
    ]);
    let extractedText = '';
    let extractionStatus: 'ok' | 'failed' = 'failed';
    let extractionError = '';
    try {
      const parsed = await pdf(req.file.buffer);
      extractedText = parsed.text.trim().slice(0, 200_000);
      extractionStatus = extractedText ? 'ok' : 'failed';
      if (!extractedText) extractionError = 'No selectable text was found. This may be a scanned PDF.';
    } catch {
      extractionError = 'Text extraction failed. The PDF is still available for preview and download.';
    }
    stored = await storageService.putPdf(req.file.buffer);
    const resume = await Resume.create({
      version, filename, storageKey: stored.storageKey, storageDriver: stored.storageDriver,
      mimeType: 'application/pdf', size: req.file.size, sha256, isActive: false,
      extractedText, extractionStatus, extractionError,
    });
    const result = resume.toObject();
    delete result.storageKey;
    delete result.sha256;
    delete result.extractedText;
    return res.status(201).json({ resume: { ...result, extractedText } });
  } catch (error) {
    if (stored) await storageService.deletePdf(stored.storageKey, stored.storageDriver).catch(() => undefined);
    return next(error);
  }
});

adminRouter.post('/resumes/:id/activate', async (req, res, next) => {
  try {
    const id = idSchema.parse(req.params.id);
    const resume = await Resume.findById(id);
    if (!resume) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Resume version not found.' } });
    await Resume.updateMany({ isActive: true }, { $set: { isActive: false } });
    resume.isActive = true;
    await resume.save();
    return res.json({ resume: { id: String(resume._id), version: resume.version, filename: resume.filename, isActive: true } });
  } catch (error) { return next(error); }
});

adminRouter.put('/resumes/:id/extracted-text', async (req, res, next) => {
  try {
    const id = idSchema.parse(req.params.id);
    const body = z.object({ extractedText: z.string().max(200_000) }).strict().parse(req.body);
    const resume = await Resume.findByIdAndUpdate(id, { $set: { extractedText: body.extractedText, extractionStatus: body.extractedText.trim() ? 'ok' : 'failed', extractionError: '' } }, { new: true }).select('+extractedText');
    if (!resume) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Resume version not found.' } });
    return res.json({ resume: { id: String(resume._id), extractedText: resume.extractedText, extractionStatus: resume.extractionStatus } });
  } catch (error) { return next(error); }
});

adminRouter.get('/resumes/:id/file', async (req, res, next) => {
  try {
    const id = idSchema.parse(req.params.id);
    const resume = await Resume.findById(id).lean();
    if (!resume) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Resume version not found.' } });
    const buffer = await storageService.readPdf(resume.storageKey, resume.storageDriver);
    setPdfHeaders(res, resume.filename, 'inline', buffer.length);
    return res.send(buffer);
  } catch (error) { return next(error); }
});

adminRouter.get('/content', async (_req, res, next) => {
  try { const [content, settings] = await Promise.all([PortfolioContent.findOne({ key: 'primary' }).lean(), SiteSettings.findOne({ key: 'primary' }).lean()]); return res.json({ content, settings }); }
  catch (error) { return next(error); }
});

const singletonSchema = z.record(z.string(), z.unknown());
adminRouter.put('/content', async (req, res, next) => {
  try { const body = singletonSchema.parse(req.body); const allowed = ['hero', 'about']; const update = Object.fromEntries(Object.entries(body).filter(([key]) => allowed.includes(key))); const content = await PortfolioContent.findOneAndUpdate({ key: 'primary' }, { $set: update }, { new: true, upsert: true, runValidators: true }).lean(); return res.json({ content }); }
  catch (error) { return next(error); }
});
adminRouter.put('/site-settings', async (req, res, next) => {
  try { const body = singletonSchema.parse(req.body); const allowed = ['logoText', 'navCta', 'sections', 'seo', 'contact']; const update = Object.fromEntries(Object.entries(body).filter(([key]) => allowed.includes(key))); const settings = await SiteSettings.findOneAndUpdate({ key: 'primary' }, { $set: update }, { new: true, upsert: true, runValidators: true }).lean(); return res.json({ settings }); }
  catch (error) { return next(error); }
});

adminRouter.get('/messages', async (req, res, next) => {
  try { const limit = Math.min(Math.max(Number(req.query.limit) || 50, 1), 100); const messages = await ContactMessage.find().select('-ipHash').sort({ createdAt: -1 }).limit(limit).lean(); return res.json({ messages }); }
  catch (error) { return next(error); }
});
adminRouter.patch('/messages/:id', async (req, res, next) => {
  try { const id = idSchema.parse(req.params.id); const body = z.object({ status: z.enum(['new', 'read', 'archived']) }).strict().parse(req.body); const message = await ContactMessage.findByIdAndUpdate(id, { $set: body }, { new: true }).select('-ipHash').lean(); if (!message) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Message not found.' } }); return res.json({ message }); }
  catch (error) { return next(error); }
});

adminRouter.get('/:resource', async (req, res, next) => {
  try { const resource = resourceSchema.parse(req.params.resource); const config = collections[resource]; const records = await config.model.find().sort({ order: 1, createdAt: 1 }).lean(); return res.json({ records }); }
  catch (error) { return next(error); }
});
adminRouter.post('/:resource', async (req, res, next) => {
  try { const resource = resourceSchema.parse(req.params.resource); const data = pickAllowed(resource, req.body); const record = await collections[resource].model.create(data); return res.status(201).json({ record }); }
  catch (error) { return next(error); }
});
adminRouter.patch('/:resource/:id', async (req, res, next) => {
  try { const resource = resourceSchema.parse(req.params.resource); const id = idSchema.parse(req.params.id); const data = pickAllowed(resource, req.body); const record = await collections[resource].model.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }); if (!record) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Record not found.' } }); return res.json({ record }); }
  catch (error) { return next(error); }
});
adminRouter.delete('/:resource/:id', async (req, res, next) => {
  try { const resource = resourceSchema.parse(req.params.resource); const id = idSchema.parse(req.params.id); const record = await collections[resource].model.findByIdAndDelete(id); if (!record) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Record not found.' } }); return res.json({ message: 'Record deleted.' }); }
  catch (error) { return next(error); }
});