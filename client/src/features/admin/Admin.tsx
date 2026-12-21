import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api';

const navItems = [
  { label: 'Overview', path: '/admin', icon: '◫' },
  { label: 'Profile & About', path: '/admin/content', icon: '◉' },
  { label: 'Experience', path: '/admin/experience', icon: '↗' },
  { label: 'Projects', path: '/admin/projects', icon: '▧' },
  { label: 'Skills', path: '/admin/skills', icon: '✳' },
  { label: 'Achievements', path: '/admin/achievements', icon: '✧' },
  { label: 'AI Lab', path: '/admin/lab', icon: '⌘' },
  { label: 'Resume manager', path: '/admin/resumes', icon: '▤' },
  { label: 'Site settings', path: '/admin/settings', icon: '⚙' },
  { label: 'Inbox', path: '/admin/messages', icon: '✉' },
];

const resourceLabels: Record<string, string> = {
  experience: 'Experience', projects: 'Projects', skills: 'Skill categories',
  achievements: 'Achievements', lab: 'AI Lab items',
};

const emptyRecords: Record<string, Record<string, unknown>> = {
  experience: { organization: '', title: '', startDate: '', endDate: null, isCurrent: false, description: '', responsibilities: [], technologies: [], achievements: [], projectLinks: [], status: 'draft', order: 0 },
  projects: { slug: '', name: '', tagline: '', description: '', technologies: [], features: [], challenges: [], solutions: [], outcomes: [], featured: false, status: 'draft', order: 0 },
  skills: { name: '', items: [], visible: true, status: 'draft', order: 0 },
  achievements: { title: '', issuer: '', date: '', kind: 'certification', description: '', status: 'draft', order: 0 },
  lab: { title: '', category: '', description: '', technologies: [], status: 'draft', order: 0 },
};

function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const login = useMutation({
    mutationFn: () => adminApi.login({ email, password }),
    onSuccess: (result) => { queryClient.setQueryData(['admin-me'], result); navigate('/admin'); },
    onError: (reason) => setError(reason instanceof Error ? reason.message : 'Unable to sign in.'),
  });
  return (
    <main className="admin-login min-h-screen px-5 py-12">
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center">
        <Link to="/" className="mb-12 text-sm font-semibold tracking-[0.2em] text-white/70">← BACK TO PORTFOLIO</Link>
        <p className="eyebrow !text-blue-300">PRIVATE WORKSPACE</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Welcome back.</h1>
        <p className="mt-3 text-sm text-white/55">Sign in to manage your portfolio content.</p>
        <form className="mt-9 space-y-5" onSubmit={(event) => { event.preventDefault(); setError(''); login.mutate(); }}>
          <label className="block text-sm text-white/75">Email address
            <input autoComplete="username" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="admin-input mt-2" placeholder="you@example.com" />
          </label>
          <label className="block text-sm text-white/75">Password
            <input autoComplete="current-password" type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="admin-input mt-2" placeholder="Your admin password" />
          </label>
          {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
          <button className="admin-primary w-full" type="submit" disabled={login.isPending}>{login.isPending ? 'Signing in…' : 'Sign in securely'}</button>
        </form>
        <p className="mt-8 text-xs text-white/35">Admin access is private. Accounts are created from the server, not through this page.</p>
      </div>
    </main>
  );
}

function ResumeManager() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ['admin-resumes'], queryFn: adminApi.resumes });
  const resumes = data?.resumes ?? [];
  const [selectedId, setSelectedId] = useState('');
  const [extractedText, setExtractedText] = useState('');
  const [message, setMessage] = useState('');
  const selected = resumes.find((resume) => resume._id === selectedId);
  useEffect(() => { setExtractedText(selected?.extractedText ?? ''); }, [selected]);
  const upload = useMutation({
    mutationFn: adminApi.uploadResume,
    onSuccess: (result) => { setSelectedId(result.resume._id); setMessage(`Uploaded ${result.resume.filename}. Review the extracted text before using it as AI knowledge.`); queryClient.invalidateQueries({ queryKey: ['admin-resumes'] }); },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Upload failed.'),
  });
  const activate = useMutation({
    mutationFn: adminApi.activateResume,
    onSuccess: () => { setMessage('This resume is now the public CV.'); queryClient.invalidateQueries({ queryKey: ['admin-resumes'] }); queryClient.invalidateQueries({ queryKey: ['public', 'resume'] }); },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Could not activate this resume.'),
  });
  const saveText = useMutation({
    mutationFn: () => adminApi.saveResumeText(selectedId, extractedText),
    onSuccess: () => { setMessage('Extracted text saved.'); queryClient.invalidateQueries({ queryKey: ['admin-resumes'] }); },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Could not save extracted text.'),
  });
  const approveKnowledge = useMutation({
    mutationFn: (approved: boolean) => adminApi.approveResumeKnowledge(selectedId, approved),
    onSuccess: () => { setMessage('AI knowledge approval updated.'); queryClient.invalidateQueries({ queryKey: ['admin-resumes'] }); },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Could not update AI approval.'),
  });

  return <><PageHeading eyebrow="DOCUMENTS" title="Resume manager" description="Upload PDF versions, review extracted text, preview a document, and choose which CV is visible to portfolio visitors." />
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
      <div><h2 className="font-semibold">Upload a new version</h2><p className="mt-1 text-sm text-muted">PDF only · maximum 5 MB · previous versions are kept.</p></div>
      <label className="admin-primary cursor-pointer">{upload.isPending ? 'Uploading…' : 'Choose PDF'}<input className="sr-only" type="file" accept="application/pdf,.pdf" disabled={upload.isPending} onChange={(event) => { const file = event.target.files?.[0]; if (file) { setMessage(''); upload.mutate(file); } event.currentTarget.value = ''; }} /></label>
    </div>
    {message && <p role="status" className="mb-5 text-sm text-muted">{message}</p>}
    {isLoading ? <p className="text-sm text-muted">Loading resume versions…</p> : isError ? <p role="alert" className="text-sm text-rose-600">Could not load resume versions.</p> : <div className="grid gap-5 xl:grid-cols-[minmax(230px,.75fr)_minmax(0,1.5fr)]">
      <section className="admin-panel"><div className="flex items-center justify-between"><h2 className="font-semibold">Versions</h2><span className="text-xs text-muted">{resumes.length} saved</span></div>
        <div className="mt-4 space-y-2">{resumes.map((resume) => <button key={resume._id} onClick={() => setSelectedId(resume._id)} className={`admin-record ${selectedId === resume._id ? 'is-selected' : ''}`}><span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-medium">{resume.filename}</span>{resume.isActive && <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-medium text-emerald-700">LIVE</span>}</span><span className="mt-1 block text-xs text-muted">Version {resume.version} · {resume.extractionStatus === 'ok' ? 'Text extracted' : 'Text needs review'}</span></button>)}{resumes.length === 0 && <p className="py-5 text-sm text-muted">No CV uploaded yet.</p>}</div>
      </section>
      <section className="admin-panel min-w-0">{selected ? <>
        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-wider text-muted">Version {selected.version}</p><h2 className="mt-1 break-all font-semibold">{selected.filename}</h2><p className="mt-1 text-xs text-muted">{(Number(selected.size) / 1024).toFixed(0)} KB · {selected.uploadedAt ? new Date(String(selected.uploadedAt)).toLocaleDateString() : ''}</p></div>
          {!selected.isActive && <button className="admin-primary" onClick={() => activate.mutate(selected._id)} disabled={activate.isPending}>{activate.isPending ? 'Publishing…' : 'Make active CV'}</button>}
        </div>
        {selected.extractionError && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{String(selected.extractionError)}</p>}
        <div className="mt-5"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">PDF preview</h3><a className="text-sm text-blue-700 underline" href={adminApi.resumeFileUrl(selected._id)} target="_blank" rel="noreferrer">Open in new tab ↗</a></div><iframe title={`Preview of ${selected.filename}`} src={adminApi.resumeFileUrl(selected._id)} className="h-[480px] w-full rounded-lg border border-black/10 bg-white" /></div>
        <div className="mt-6"><div className="mb-2 flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">Extracted text</h3><span className="text-xs text-muted">Editable · max 200,000 characters</span></div><textarea value={extractedText} maxLength={200000} onChange={(event) => setExtractedText(event.target.value)} className="admin-code-editor" aria-label="Extracted resume text" placeholder="Text extracted from the PDF will appear here. You can correct it manually." /><div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted">{extractedText.length.toLocaleString()} / 200,000 characters</p><button className="admin-primary" onClick={() => saveText.mutate()} disabled={saveText.isPending}>{saveText.isPending ? 'Saving…' : 'Save extracted text'}</button></div></div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-black/10 bg-black/[.02] p-4"><div><p className="text-sm font-semibold">Use this CV as AI knowledge</p><p className="mt-1 max-w-lg text-xs leading-5 text-muted">Only enable this after reviewing the extracted text above. Approved text may be used to answer public visitor questions.</p><p className="mt-1 text-xs font-medium">{selected.knowledgeApproved ? 'Currently approved' : 'Not approved'}</p></div><button className={selected.knowledgeApproved ? 'admin-secondary' : 'admin-primary'} onClick={() => approveKnowledge.mutate(!selected.knowledgeApproved)} disabled={approveKnowledge.isPending || !extractedText.trim()}>{approveKnowledge.isPending ? 'Updating…' : selected.knowledgeApproved ? 'Remove AI approval' : 'Approve for AI'}</button></div>
      </> : <div className="flex min-h-64 flex-col items-center justify-center text-center"><span className="text-3xl text-black/20">▤</span><h2 className="mt-3 font-semibold">Choose a resume version</h2><p className="mt-1 max-w-xs text-sm text-muted">Upload a PDF or select an existing version to preview and edit its extracted text.</p></div>}</section>
    </div>}</>;
}

function AdminShell({ children, email }: { children: React.ReactNode; email: string }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const logout = useMutation({ mutationFn: adminApi.logout, onSuccess: () => { queryClient.clear(); navigate('/admin/login'); } });
  const pathname = useLocation().pathname;
  return (
    <div className="admin-shell min-h-screen md:flex">
      <aside className="admin-sidebar flex w-full flex-col md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-6">
          <div><p className="text-xs font-semibold tracking-[0.22em] text-blue-300">PORTFOLIO</p><p className="mt-1 text-sm text-white/55">Control room</p></div>
          <div className="flex items-center gap-2"><Link to="/" aria-label="Open public portfolio" className="rounded-full border border-white/15 px-3 py-2 text-xs text-white/70">View site ↗</Link><button onClick={() => logout.mutate()} disabled={logout.isPending} className="rounded-full border border-white/15 px-3 py-2 text-xs text-white/70 md:hidden">Sign out</button></div>
        </div>
        <nav aria-label="Admin navigation" className="flex gap-1 overflow-x-auto px-3 py-4 md:flex-1 md:flex-col md:overflow-y-auto">
          {navItems.map((item) => {
            const active = item.path === '/admin' ? pathname === item.path : pathname.startsWith(item.path);
            return <Link key={item.path} to={item.path} className={`admin-nav-item ${active ? 'is-active' : ''}`}><span className="w-6 text-center">{item.icon}</span><span>{item.label}</span></Link>;
          })}
        </nav>
        <div className="hidden border-t border-white/10 p-5 md:block">
          <p className="truncate text-xs text-white/55">{email}</p>
          <button onClick={() => logout.mutate()} disabled={logout.isPending} className="mt-3 text-sm text-white/75 hover:text-white">Sign out ↗</button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-6xl">{children}</div>
        <div className="mt-12 border-t border-black/10 pt-5 text-xs text-black/40">Portfolio CMS · Private admin workspace</div>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <header className="mb-9"><p className="eyebrow">{eyebrow}</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-charcoal sm:text-4xl">{title}</h1><p className="mt-2 max-w-2xl text-sm text-muted">{description}</p></header>;
}

function Dashboard() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['admin-overview'], queryFn: adminApi.overview });
  return <><PageHeading eyebrow="WORKSPACE OVERVIEW" title="Your portfolio, in one place." description="Manage the content visitors see, keep your experience current, and review incoming messages." />
    {isLoading ? <p className="text-sm text-muted">Loading overview…</p> : isError ? <p role="alert" className="text-sm text-rose-600">Could not load dashboard data. Check your server connection.</p> : <>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{Object.entries(data?.counts ?? {}).map(([key, value]) => <div key={key} className="admin-stat"><p className="text-xs uppercase tracking-wider text-muted">{key.replace(/[A-Z]/g, (letter) => ` ${letter}`).replace(/^./, (letter) => letter.toUpperCase())}</p><p className="mt-3 text-3xl font-semibold tabular-nums">{value}</p></div>)}</div>
      <div className="mt-8 rounded-2xl border border-black/10 bg-white p-6 sm:p-8"><p className="eyebrow">NEXT STEP</p><h2 className="mt-2 text-xl font-semibold">Make the portfolio yours.</h2><p className="mt-2 max-w-2xl text-sm text-muted">Start with Profile & About, then update your experience and projects. Keep entries in draft until they are ready to publish.</p><Link to="/admin/content" className="admin-primary mt-5 inline-flex">Edit profile content <span aria-hidden="true">↗</span></Link></div>
    </>}</>;
}

function JsonContentEditor({ type }: { type: 'content' | 'settings' }) {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ['admin-content'], queryFn: adminApi.content });
  const [json, setJson] = useState('');
  const [message, setMessage] = useState('');
  const value = type === 'content' ? data?.content : data?.settings;
  useEffect(() => { if (value) setJson(JSON.stringify(value, null, 2)); }, [value]);
  const save = useMutation({
    mutationFn: async () => {
      const parsed: unknown = JSON.parse(json);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Enter a JSON object.');
      return type === 'content' ? adminApi.saveContent(parsed as Record<string, unknown>) : adminApi.saveSettings(parsed as Record<string, unknown>);
    },
    onSuccess: () => { setMessage('Saved successfully.'); queryClient.invalidateQueries({ queryKey: ['admin-content'] }); queryClient.invalidateQueries({ queryKey: ['site-content'] }); },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Unable to save changes.'),
  });
  return <><PageHeading eyebrow={type === 'content' ? 'PROFILE EDITOR' : 'SITE CONFIGURATION'} title={type === 'content' ? 'Profile & About' : 'Site settings'} description={type === 'content' ? 'Edit hero and about content. Keep the JSON structure intact and replace bracketed placeholders with approved information.' : 'Edit navigation, SEO, contact details, and social links. Changes are saved to the database.'} />
    {isLoading ? <p className="text-sm text-muted">Loading editor…</p> : isError ? <p role="alert" className="text-sm text-rose-600">Could not load saved content.</p> : <div className="rounded-2xl border border-black/10 bg-white p-4 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs font-medium uppercase tracking-wider text-muted">{type === 'content' ? 'hero + about' : 'site settings'}</p><span className="text-xs text-muted">JSON editor · Advanced</span></div>
      <textarea spellCheck={false} value={json} onChange={(event) => { setJson(event.target.value); setMessage(''); }} className="admin-code-editor" aria-label="Content JSON" />
      <div className="mt-4 flex flex-wrap items-center gap-4"><button className="admin-primary" onClick={() => save.mutate()} disabled={save.isPending}>{save.isPending ? 'Saving…' : 'Save changes'}</button>{message && <p role="status" className="text-sm text-muted">{message}</p>}</div>
    </div>}</>;
}

function ResourceManager({ resource }: { resource: string }) {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ['admin-records', resource], queryFn: () => adminApi.records(resource) });
  const records = data?.records ?? [];
  const [selectedId, setSelectedId] = useState('');
  const [json, setJson] = useState('');
  const [message, setMessage] = useState('');
  const selected = useMemo(() => records.find((record) => record._id === selectedId), [records, selectedId]);
  useEffect(() => { if (selected) setJson(JSON.stringify(selected, null, 2)); }, [selected]);
  const save = useMutation({
    mutationFn: async () => {
      const parsed: unknown = JSON.parse(json);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Enter a JSON object.');
      const { _id, __v, createdAt, updatedAt, ...payload } = parsed as Record<string, unknown>;
      return selectedId === 'new' ? adminApi.createRecord(resource, payload) : adminApi.updateRecord(resource, selectedId, payload);
    },
    onSuccess: () => { setMessage('Record saved.'); setSelectedId(''); queryClient.invalidateQueries({ queryKey: ['admin-records', resource] }); queryClient.invalidateQueries({ queryKey: ['admin-overview'] }); },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Unable to save record.'),
  });
  const remove = useMutation({
    mutationFn: () => adminApi.deleteRecord(resource, selectedId),
    onSuccess: () => { setSelectedId(''); setJson(''); setMessage('Record deleted.'); queryClient.invalidateQueries({ queryKey: ['admin-records', resource] }); queryClient.invalidateQueries({ queryKey: ['admin-overview'] }); },
    onError: (error) => setMessage(error instanceof Error ? error.message : 'Unable to delete record.'),
  });
  return <><PageHeading eyebrow="CONTENT COLLECTION" title={resourceLabels[resource] ?? resource} description="Create, edit, reorder with the order field, and publish or unpublish entries. Draft records are not visible on the public portfolio." />
    {isLoading ? <p className="text-sm text-muted">Loading records…</p> : isError ? <p role="alert" className="text-sm text-rose-600">Could not load records.</p> : <div className="grid gap-5 xl:grid-cols-[minmax(230px,0.8fr)_minmax(0,1.5fr)]">
      <section className="admin-panel"><div className="flex items-center justify-between gap-3"><h2 className="font-semibold">Entries <span className="ml-1 text-xs font-normal text-muted">({records.length})</span></h2><button className="admin-small-primary" onClick={() => { setSelectedId('new'); setJson(JSON.stringify(emptyRecords[resource] ?? {}, null, 2)); setMessage(''); }}>+ New</button></div>
        <div className="mt-4 space-y-2">{records.map((record) => <button key={record._id} onClick={() => { setSelectedId(record._id); setMessage(''); }} className={`admin-record ${selectedId === record._id ? 'is-selected' : ''}`}><span className="block truncate text-sm font-medium">{String(record.name ?? record.title ?? record.organization ?? record.slug ?? 'Untitled entry')}</span><span className="mt-1 block text-xs text-muted">{String(record.status ?? (record.visible === false ? 'hidden' : 'active'))}</span></button>)}{records.length === 0 && <p className="py-5 text-sm text-muted">No records yet. Create your first entry.</p>}</div>
      </section>
      <section className="admin-panel min-w-0">{selectedId ? <><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">{selectedId === 'new' ? 'New entry' : 'Edit entry'}</h2>{selectedId !== 'new' && <button className="text-sm text-rose-600" onClick={() => { if (window.confirm('Delete this record permanently?')) remove.mutate(); }}>Delete</button>}</div><p className="mt-2 text-xs text-muted">Edit the record fields below as JSON. Use <code>"status": "published"</code> when the content is ready for the public site.</p><textarea spellCheck={false} value={json} onChange={(event) => { setJson(event.target.value); setMessage(''); }} className="admin-code-editor mt-4" aria-label="Record JSON" /><div className="mt-4 flex flex-wrap items-center gap-4"><button className="admin-primary" onClick={() => save.mutate()} disabled={save.isPending || remove.isPending}>{save.isPending ? 'Saving…' : 'Save entry'}</button>{message && <p role="status" className="text-sm text-muted">{message}</p>}</div></> : <div className="flex min-h-64 flex-col items-center justify-center text-center"><span className="text-3xl text-black/20">✳</span><h2 className="mt-3 font-semibold">Select an entry</h2><p className="mt-1 max-w-xs text-sm text-muted">Choose an item to edit, or create a new entry.</p></div>}</section>
    </div>}</>;
}

function Inbox() {
  const queryClient = useQueryClient();
  const { data, isLoading, isError } = useQuery({ queryKey: ['admin-messages'], queryFn: adminApi.messages });
  const update = useMutation({ mutationFn: ({ id, status }: { id: string; status: 'read' | 'archived' }) => adminApi.updateMessage(id, status), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-messages'] }) });
  return <><PageHeading eyebrow="CONTACT" title="Inbox" description="Messages sent through the public portfolio contact form. Private network metadata is not shown here." />
    {isLoading ? <p className="text-sm text-muted">Loading messages…</p> : isError ? <p role="alert" className="text-sm text-rose-600">Could not load messages.</p> : <div className="space-y-3">{(data?.messages ?? []).map((message) => <article key={message._id} className="admin-panel"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">{String(message.name)}</h2><a className="text-sm text-blue-700 underline" href={`mailto:${String(message.email)}`}>{String(message.email)}</a></div><span className="rounded-full bg-black/5 px-3 py-1 text-xs text-muted">{String(message.status)}</span></div><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-black/75">{String(message.message)}</p><div className="mt-4 flex flex-wrap items-center justify-between gap-3"><time className="text-xs text-muted">{message.createdAt ? new Date(String(message.createdAt)).toLocaleString() : ''}</time><div className="flex gap-3">{message.status === 'new' && <button className="text-sm text-blue-700" onClick={() => update.mutate({ id: message._id, status: 'read' })}>Mark as read</button>}{message.status !== 'archived' && <button className="text-sm text-muted" onClick={() => update.mutate({ id: message._id, status: 'archived' })}>Archive</button>}</div></div></article>)}{(data?.messages ?? []).length === 0 && <div className="admin-panel text-sm text-muted">Your inbox is empty.</div>}</div>}</>;
}

export function AdminLoginPage() {
  const me = useQuery({ queryKey: ['admin-me'], queryFn: adminApi.me, retry: false });
  if (me.isSuccess) return <Navigate to="/admin" replace />;
  return <AdminLogin />;
}

export default function AdminApp() {
  const me = useQuery({ queryKey: ['admin-me'], queryFn: adminApi.me, retry: false });
  const pathname = useLocation().pathname;
  if (me.isPending) return <div className="admin-login flex min-h-screen items-center justify-center text-sm text-white/70">Checking admin session…</div>;
  if (me.isError) return <Navigate to="/admin/login" replace state={{ from: pathname }} />;
  const segment = pathname.replace('/admin', '').split('/').filter(Boolean)[0] ?? '';
  let page;
  if (!segment) page = <Dashboard />;
  else if (segment === 'content') page = <JsonContentEditor type="content" />;
  else if (segment === 'settings') page = <JsonContentEditor type="settings" />;
  else if (segment === 'messages') page = <Inbox />;
  else if (segment === 'resumes') page = <ResumeManager />;
  else if (resourceLabels[segment]) page = <ResourceManager resource={segment} />;
  else page = <PageHeading eyebrow="NOT FOUND" title="Page not found" description="Choose a section from the admin navigation." />;
  return <AdminShell email={me.data.admin.email}>{page}</AdminShell>;
}