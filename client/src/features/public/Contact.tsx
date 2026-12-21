import { useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { ContactArt } from '@/components/artwork/ContactArt';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { publicApi } from '@/lib/api';
import type { ContactContent } from '@/lib/types';

const schema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(80),
  email: z.string().trim().email('Enter a valid email address.').max(160),
  message: z.string().trim().min(10, 'Please add a little more detail.').max(3000),
  website: z.string().max(0).optional(),
});
type FormValues = z.infer<typeof schema>;

export function Contact({ content, label, index }: { content: ContactContent; label: string; index: number }) {
  const startedAt = useRef<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [serverMessage, setServerMessage] = useState('');
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', message: '', website: '' },
  });
  const emailHref = useMemo(() => content.email.trim() ? `mailto:${content.email.trim()}` : undefined, [content.email]);

  const submit = async (values: FormValues) => {
    setStatus('idle');
    const formStartedAt = startedAt.current;
    if (values.website || formStartedAt === null || Date.now() - formStartedAt < 2500) {
      setStatus('success');
      reset();
      return;
    }
    try {
      await publicApi.submitContact({ name: values.name, email: values.email, message: values.message, website: values.website ?? '', startedAt: formStartedAt });
      setStatus('success');
      reset();
    } catch (error) {
      setStatus('error');
      setServerMessage(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative isolate overflow-hidden border-t border-white/10 bg-night py-section text-ivory">
      <ContactArt />
      <div className="page relative grid-12 gap-y-14">
        <div className="col-span-4 md:col-span-8 lg:col-span-7">
          <SectionHeader id="contact-title" index={index} label={label} title={content.title} inverted />
          <p className="mt-6 max-w-lg text-ivory/65">{content.body}</p>
          {emailHref ? <a href={emailHref} className="tap mt-8 inline-flex items-center border-b border-violet pb-1 text-lg hover:text-white">{content.email}</a> : <span className="mt-8 inline-block text-sm text-ivory/45">[Contact email not published]</span>}
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
            {content.socialLinks.map((link, i) => (
              <li key={`${link.kind}-${i}`}>
                {link.url ? <a href={link.url} target="_blank" rel="noreferrer" className="tap inline-flex items-center text-sm text-ivory/70 underline-offset-4 hover:text-white hover:underline">{link.label}</a> : <span className="inline-flex min-h-11 items-center text-sm text-ivory/35">{link.label} · not set</span>}
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-4 border-t border-white/15 pt-8 md:col-span-8 lg:col-span-5 lg:col-start-8 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <h3 className="font-display text-3xl">{content.formTitle}</h3>
          <form onFocusCapture={() => { startedAt.current ??= Date.now(); }} onSubmit={handleSubmit(submit)} className="mt-7 space-y-5" noValidate>
            <div>
              <label htmlFor="contact-name" className="eyebrow !text-ivory/60">Name</label>
              <input id="contact-name" autoComplete="name" {...register('name')} aria-invalid={Boolean(errors.name)} className="mt-2 min-h-12 w-full border-b border-white/25 bg-transparent px-1 py-2 text-base text-white placeholder:text-white/35 focus:border-violet focus:outline-none" placeholder="[Your name]" />
              {errors.name && <p className="mt-1 text-sm text-rose-300">{errors.name.message}</p>}
            </div>
            <div>
              <label htmlFor="contact-email" className="eyebrow !text-ivory/60">Email</label>
              <input id="contact-email" type="email" autoComplete="email" {...register('email')} aria-invalid={Boolean(errors.email)} className="mt-2 min-h-12 w-full border-b border-white/25 bg-transparent px-1 py-2 text-base text-white placeholder:text-white/35 focus:border-violet focus:outline-none" placeholder="you@example.com" />
              {errors.email && <p className="mt-1 text-sm text-rose-300">{errors.email.message}</p>}
            </div>
            <div>
              <label htmlFor="contact-message" className="eyebrow !text-ivory/60">Message</label>
              <textarea id="contact-message" rows={4} {...register('message')} aria-invalid={Boolean(errors.message)} className="mt-2 w-full resize-y border-b border-white/25 bg-transparent px-1 py-2 text-base text-white placeholder:text-white/35 focus:border-violet focus:outline-none" placeholder="[How can we work together?]" />
              {errors.message && <p className="mt-1 text-sm text-rose-300">{errors.message.message}</p>}
            </div>
            <div className="absolute -left-[10000px]" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input id="contact-website" tabIndex={-1} autoComplete="off" {...register('website')} />
            </div>
            <button type="submit" disabled={isSubmitting} className="tap inline-flex items-center justify-center bg-ivory px-6 text-sm font-medium text-charcoal transition-colors hover:bg-violet hover:text-white disabled:cursor-wait disabled:opacity-60">
              {isSubmitting ? 'Sending…' : content.submitLabel}
            </button>
            {status === 'success' && <p role="status" className="text-sm text-emerald-300">{content.successMessage}</p>}
            {status === 'error' && <p role="alert" className="text-sm text-rose-300">{serverMessage}</p>}
          </form>
        </div>
      </div>
    </section>
  );
}