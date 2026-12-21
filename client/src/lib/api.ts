import { z } from 'zod';

const apiBase = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
let csrfToken = '';
const ctaSchema = z.object({ label: z.string(), href: z.string() });
const socialSchema = z.object({ label: z.string(), url: z.string(), kind: z.enum(['linkedin', 'github', 'website', 'other']) });
const siteSchema = z.object({
  logoText: z.string(), navCta: ctaSchema,
  sections: z.array(z.object({ id: z.string(), label: z.string(), enabled: z.boolean(), inNav: z.boolean() })),
  seo: z.object({ title: z.string(), description: z.string(), imageUrl: z.string().optional() }).optional(),
  contact: z.object({ eyebrow: z.string(), title: z.string(), body: z.string(), email: z.string(), formTitle: z.string(), submitLabel: z.string(), successMessage: z.string(), socialLinks: z.array(socialSchema) }),
  hero: z.object({ greeting: z.string(), name: z.string(), headline: z.string(), intro: z.string(), roles: z.array(z.string()), ctaPrimary: ctaSchema, ctaSecondary: ctaSchema, portraitUrl: z.string().optional(), portraitAlt: z.string().optional() }),
  about: z.object({ intro: z.string(), philosophy: z.string(), interests: z.array(z.string()), highlights: z.array(z.object({ title: z.string(), text: z.string() })), imageUrl: z.string().optional(), imageAlt: z.string().optional() }),
});
const experienceSchema = z.array(z.object({ id: z.string(), organization: z.string(), title: z.string(), startDate: z.string(), endDate: z.string().nullable(), isCurrent: z.boolean(), description: z.string(), responsibilities: z.array(z.string()), technologies: z.array(z.string()), achievements: z.array(z.string()), projectLinks: z.array(ctaSchema) }));
const projectSchema = z.array(z.object({ id: z.string(), slug: z.string(), name: z.string(), tagline: z.string(), description: z.string(), coverUrl: z.string().optional(), coverAlt: z.string().optional(), technologies: z.array(z.string()), features: z.array(z.string()), challenges: z.array(z.string()), solutions: z.array(z.string()), outcomes: z.array(z.string()), githubUrl: z.string().optional(), liveUrl: z.string().optional(), featured: z.boolean() }));
const skillsSchema = z.array(z.object({ id: z.string(), name: z.string(), items: z.array(z.object({ name: z.string() })) }));
const labSchema = z.array(z.object({ id: z.string(), title: z.string(), category: z.string(), description: z.string(), technologies: z.array(z.string()), href: z.string().optional() }));
const resumeSchema = z.object({ available: z.boolean(), filename: z.string().optional(), updatedAt: z.string().optional(), previewUrl: z.string().optional(), downloadUrl: z.string().optional() });
const contactResponseSchema = z.object({ message: z.string() });

async function getJson<T>(path: string, schema: z.ZodType<T>): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, { headers: { Accept: 'application/json' } });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = typeof payload === 'object' && payload !== null && 'error' in payload ? payload.error : null;
    const message = typeof error === 'object' && error !== null && 'message' in error ? String(error.message) : 'The request failed.';
    throw new Error(message);
  }
  return schema.parse(payload);
}

export const publicApi = {
  site: () => getJson('/public/site', siteSchema),
  experience: () => getJson('/public/experience', experienceSchema),
  projects: () => getJson('/public/projects', projectSchema),
  skills: () => getJson('/public/skills', skillsSchema),
  lab: () => getJson('/public/lab', labSchema),
  resume: () => getJson('/public/resume', resumeSchema),
  assistantConfig: () => getJson('/assistant/config', z.object({ enabled: z.boolean(), displayName: z.string(), greeting: z.string(), suggestedQuestions: z.array(z.string()) })),
  async assistantChat(input: { message: string; history: Array<{ role: 'user' | 'assistant'; content: string }> }) {
    const response = await fetch(`${apiBase}/assistant/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(input) });
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const error = typeof payload === 'object' && payload !== null && 'error' in payload ? payload.error : null;
      const message = typeof error === 'object' && error !== null && 'message' in error ? String(error.message) : 'The assistant is temporarily unavailable.';
      throw new Error(message);
    }
    return z.object({ answer: z.string() }).parse(payload);
  },
  async submitContact(input: { name: string; email: string; message: string; website: string; startedAt: number }) {
    const response = await fetch(`${apiBase}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(input),
    });
    const payload: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const error = typeof payload === 'object' && payload !== null && 'error' in payload ? payload.error : null;
      const message = typeof error === 'object' && error !== null && 'message' in error ? String(error.message) : 'Your message could not be sent. Please try again later.';
      throw new Error(message);
    }
    return contactResponseSchema.parse(payload);
  },
};

async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const method = (init.method || 'GET').toUpperCase();
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && csrfToken) headers.set('X-CSRF-Token', csrfToken);
  const response = await fetch(`${apiBase}${path}`, { ...init, method, headers, credentials: 'include' });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = typeof payload === 'object' && payload !== null && 'error' in payload ? payload.error : null;
    const message = typeof error === 'object' && error !== null && 'message' in error ? String(error.message) : 'The admin request failed.';
    throw new Error(message);
  }
  if (typeof payload === 'object' && payload !== null && 'csrfToken' in payload && typeof payload.csrfToken === 'string') csrfToken = payload.csrfToken;
  return payload as T;
}

export const adminApi = {
  async login(input: { email: string; password: string }) {
    const result = await adminRequest<{ admin: { email: string }; csrfToken: string }>('/auth/login', { method: 'POST', body: JSON.stringify(input) });
    csrfToken = result.csrfToken;
    return result;
  },
  async me() {
    const result = await adminRequest<{ admin: { id: string; email: string }; csrfToken: string }>('/auth/me');
    csrfToken = result.csrfToken;
    return result;
  },
  logout: () => adminRequest<{ message: string }>('/auth/logout', { method: 'POST' }),
  overview: () => adminRequest<{ counts: Record<string, number> }>('/admin/overview'),
  content: () => adminRequest<{ content: Record<string, unknown>; settings: Record<string, unknown> }>('/admin/content'),
  saveContent: (content: Record<string, unknown>) => adminRequest('/admin/content', { method: 'PUT', body: JSON.stringify(content) }),
  saveSettings: (settings: Record<string, unknown>) => adminRequest('/admin/site-settings', { method: 'PUT', body: JSON.stringify(settings) }),
  records: (resource: string) => adminRequest<{ records: Array<Record<string, unknown> & { _id: string }> }>(`/admin/${resource}`),
  createRecord: (resource: string, record: Record<string, unknown>) => adminRequest(`/admin/${resource}`, { method: 'POST', body: JSON.stringify(record) }),
  updateRecord: (resource: string, id: string, record: Record<string, unknown>) => adminRequest(`/admin/${resource}/${id}`, { method: 'PATCH', body: JSON.stringify(record) }),
  deleteRecord: (resource: string, id: string) => adminRequest(`/admin/${resource}/${id}`, { method: 'DELETE' }),
  messages: () => adminRequest<{ messages: Array<Record<string, unknown> & { _id: string; status: string }> }>('/admin/messages'),
  updateMessage: (id: string, status: 'new' | 'read' | 'archived') => adminRequest(`/admin/messages/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  resumes: () => adminRequest<{ resumes: Array<Record<string, unknown> & { _id: string; filename: string; version: number; isActive: boolean; extractedText: string; extractionStatus: string }> }>('/admin/resumes'),
  uploadResume: (file: File) => { const form = new FormData(); form.append('file', file); return adminRequest<{ resume: { _id: string; filename: string; version: number; extractedText: string; extractionStatus: string } }>('/admin/resumes', { method: 'POST', body: form }); },
  activateResume: (id: string) => adminRequest(`/admin/resumes/${id}/activate`, { method: 'POST' }),
  saveResumeText: (id: string, extractedText: string) => adminRequest(`/admin/resumes/${id}/extracted-text`, { method: 'PUT', body: JSON.stringify({ extractedText }) }),
  approveResumeKnowledge: (id: string, approved: boolean) => adminRequest(`/admin/resumes/${id}/knowledge-approval`, { method: 'PUT', body: JSON.stringify({ approved }) }),
  resumeFileUrl: (id: string) => `${apiBase}/admin/resumes/${id}/file`,
};