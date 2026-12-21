import { FormEvent, useEffect, useRef, useState } from 'react';
import { publicApi } from '@/lib/api';

type Message = { role: 'user' | 'assistant'; content: string };

export function AskPortfolio() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [greeting, setGreeting] = useState('Ask me about my experience, projects and skills.');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { publicApi.assistantConfig().then((config) => { setEnabled(config.enabled); setGreeting(config.greeting); setSuggestions(config.suggestedQuestions); }).catch(() => setEnabled(false)); }, []);
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setOpen(false); launcherRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    endRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' });
  }, [messages, busy]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    const history = messages.slice(-6);
    setMessages((current) => [...current, { role: 'user' as const, content: message }].slice(-20));
    setInput(''); setError(''); setBusy(true);
    try {
      const result = await publicApi.assistantChat({ message, history });
      setMessages((current) => [...current, { role: 'assistant' as const, content: result.answer }].slice(-20));
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'The assistant is temporarily unavailable.'); }
    finally { setBusy(false); }
  }

  function submit(event: FormEvent) { event.preventDefault(); void send(input); }

  return <div className="fixed bottom-5 right-5 z-40 sm:bottom-7 sm:right-7">
    {open && <section id="portfolio-ai-dialog" role="dialog" aria-modal="false" aria-labelledby="portfolio-ai-title" className="mb-3 flex h-[min(620px,calc(100svh-110px))] w-[min(calc(100vw-2rem),390px)] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111318] text-white shadow-2xl">
      <header className="flex items-center justify-between border-b border-white/10 px-5 py-4"><div><p className="text-xs uppercase tracking-[.18em] text-blue-300">PORTFOLIO AI</p><h2 id="portfolio-ai-title" className="mt-1 font-semibold">Ask My Portfolio</h2></div><button type="button" onClick={() => { setOpen(false); launcherRef.current?.focus(); }} aria-label="Close chat" className="rounded-full px-3 py-2 text-white/60 hover:bg-white/10">✕</button></header>
      <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 && <div className="rounded-xl bg-white/[.06] p-4"><p className="text-sm leading-6 text-white/80">{greeting}</p>{enabled && <div className="mt-4 flex flex-wrap gap-2">{suggestions.map((item) => <button key={item} type="button" onClick={() => void send(item)} className="rounded-full border border-white/15 px-3 py-2 text-left text-xs text-white/70 hover:border-blue-300/60">{item}</button>)}</div>}</div>}
        {messages.map((item, index) => <div key={`${index}-${item.role}`} className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${item.role === 'user' ? 'ml-auto bg-blue-600 text-white' : 'bg-white/[.08] text-white/85'}`}>{item.content}</div>)}
        {busy && <p className="text-xs text-white/45" role="status">Thinking…</p>}
        {error && <p className="rounded-lg bg-rose-400/10 p-3 text-xs text-rose-200" role="alert">{error}</p>}
        <div ref={endRef} />
      </div>
      <form onSubmit={submit} className="border-t border-white/10 p-3"><label htmlFor="portfolio-ai-message" className="sr-only">Your question</label><div className="flex items-center gap-2"><input ref={inputRef} id="portfolio-ai-message" value={input} onChange={(event) => setInput(event.target.value)} maxLength={600} disabled={!enabled || busy} placeholder={enabled ? 'Ask a question…' : 'Assistant not configured yet'} className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[.06] px-3 py-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-blue-300/60"/><button type="submit" disabled={!enabled || busy || input.trim().length < 2} className="rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black disabled:opacity-40">Send</button></div><p className="mt-2 px-1 text-[10px] text-white/35">Answers are based on published portfolio information.</p></form>
    </section>}
    <button ref={launcherRef} type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="portfolio-ai-dialog" aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'} className="flex items-center gap-2 rounded-full border border-white/15 bg-[#171923] px-5 py-4 text-sm font-medium text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-[#242a3b]"><span className="text-blue-300" aria-hidden="true">✳</span><span>Ask my portfolio</span></button>
  </div>;
}