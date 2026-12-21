import request from 'supertest';
import { createApp } from '../app';
import { Experience } from '../models/Experience';
import { Resume } from '../models/Resume';
import { storageService } from '../services/storage/StorageService';

const app = createApp();

describe('published content API', () => {
  it('filters to published experience and serializes only public fields', async () => {
    const findSpy = vi.spyOn(Experience, 'find').mockReturnValue({
      sort: () => ({ lean: async () => [{
        _id: '507f1f77bcf86cd799439011', organization: '[Organization]', title: '[Job title]',
        startDate: '', endDate: null, isCurrent: false, description: '[Description]',
        responsibilities: [], technologies: [], achievements: [], projectLinks: [],
        status: 'published', order: 1, privateNotes: 'must not be public',
      }] }),
    } as never);

    const response = await request(app).get('/api/public/experience').expect(200);
    expect(findSpy).toHaveBeenCalledWith({ status: 'published' });
    expect(response.body[0]).toMatchObject({ id: '507f1f77bcf86cd799439011', organization: '[Organization]' });
    expect(response.body[0]).not.toHaveProperty('privateNotes');
    expect(response.body[0]).not.toHaveProperty('status');
    findSpy.mockRestore();
  });

  it('rejects unauthenticated CV AI-knowledge approval changes', async () => {
    const response = await request(app).put('/api/admin/resumes/507f1f77bcf86cd799439011/knowledge-approval').send({ approved: true }).expect(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects oversized conversation history', async () => {
    const history = Array.from({ length: 7 }, () => ({ role: 'user', content: 'Earlier question' }));
    const response = await request(app).post('/api/assistant/chat').send({ message: 'Tell me about your work.', history }).expect(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects unauthenticated resume uploads', async () => {
    await request(app).post('/api/admin/resumes').expect(401);
  });
});

describe('portfolio assistant API', () => {
  it('exposes a safe configuration response without provider credentials', async () => {
    const response = await request(app).get('/api/assistant/config').expect(200);
    expect(response.body).toMatchObject({ displayName: 'Ask My Portfolio', suggestedQuestions: expect.any(Array) });
    expect(response.body).not.toHaveProperty('apiKey');
    expect(response.body).not.toHaveProperty('model');
  });

  it('validates chat payloads before attempting provider calls', async () => {
    const response = await request(app).post('/api/assistant/chat').send({ message: 'x', history: [] }).expect(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns a controlled unavailable response while AI is not configured', async () => {
    const response = await request(app).post('/api/assistant/chat').send({ message: 'Tell me about your projects.' }).expect(503);
    expect(response.body.error.code).toBe('ASSISTANT_UNAVAILABLE');
  });
});

describe('public resume delivery', () => {
  it('reports that no resume is available when none is active', async () => {
    const findSpy = vi.spyOn(Resume, 'findOne').mockReturnValue({ sort: () => ({ lean: async () => null }) } as never);
    const response = await request(app).get('/api/public/resume').expect(200);
    expect(response.body).toEqual({ available: false });
    findSpy.mockRestore();
  });

  it('returns 404 for preview when no resume is active', async () => {
    const findSpy = vi.spyOn(Resume, 'findOne').mockReturnValue({ sort: () => ({ lean: async () => null }) } as never);
    await request(app).get('/api/public/resume/preview').expect(404);
    findSpy.mockRestore();
  });

  it('streams the active PDF with inline disposition and safe content headers', async () => {
    const resume = {
      filename: 'portfolio-cv.pdf', storageKey: 'resumes/example.pdf', storageDriver: 'local',
      uploadedAt: new Date(),
    };
    const findSpy = vi.spyOn(Resume, 'findOne').mockReturnValue({ sort: () => ({ lean: async () => resume }) } as never);
    const readSpy = vi.spyOn(storageService, 'readPdf').mockResolvedValue(Buffer.from('%PDF-1.4 test pdf'));
    const response = await request(app).get('/api/public/resume/preview').expect(200);
    expect(response.headers['content-type']).toContain('application/pdf');
    expect(response.headers['content-disposition']).toContain('inline');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(readSpy).toHaveBeenCalledWith('resumes/example.pdf', 'local');
    findSpy.mockRestore();
    readSpy.mockRestore();
  });
});

describe('admin access control', () => {
  it('rejects unauthenticated access to admin APIs', async () => {
    const response = await request(app).get('/api/admin/overview').expect(401);
    expect(response.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects an invalid login payload before accessing the database', async () => {
    const response = await request(app).post('/api/auth/login').send({ email: 'invalid', password: '' }).expect(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('contact API', () => {
  it('rejects invalid contact input', async () => {
    const response = await request(app)
      .post('/api/contact')
      .send({ name: 'A', email: 'not-an-email', message: 'short' })
      .expect(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('silently accepts a honeypot submission without storing it', async () => {
    const response = await request(app)
      .post('/api/contact')
      .send({
        name: 'Automation',
        email: 'bot@example.com',
        message: 'This is an automated message.',
        website: 'https://spam.example',
        startedAt: Date.now() - 5000,
      })
      .expect(202);
    expect(response.body.message).toBe('Message received.');
  });

  it('rejects submissions made too quickly', async () => {
    const response = await request(app)
      .post('/api/contact')
      .send({
        name: 'Visitor',
        email: 'visitor@example.com',
        message: 'A valid message body.',
        website: '',
        startedAt: Date.now() - 500,
      })
      .expect(400);
    expect(response.body.error.code).toBe('FORM_SUBMITTED_TOO_QUICKLY');
  });
});

it('returns a consistent 404 response', async () => {
  const response = await request(app).get('/api/unknown-route').expect(404);
  expect(response.body.error.code).toBe('NOT_FOUND');
});
