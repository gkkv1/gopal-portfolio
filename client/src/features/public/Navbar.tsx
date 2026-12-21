import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { LogoMark } from '@/components/artwork/LogoMark';
import { Button } from '@/components/ui/Button';
import { useActiveSection } from '@/lib/useActiveSection';
import type { SiteContent } from '@/lib/types';

interface NavbarProps {
  site: SiteContent;
}

export function Navbar({ site }: NavbarProps) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  const links = site.sections.filter((s) => s.enabled && s.inNav);
  const active = useActiveSection(site.sections.filter((s) => s.enabled).map((s) => s.id));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Mobile menu: lock page scroll, close on Escape, move focus in and back out.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Close the menu if the viewport grows into the desktop layout.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const linkCls = (id: string) =>
    `relative py-2 text-sm font-medium tracking-wide transition-colors duration-300 ${
      active === id ? 'text-charcoal' : 'text-muted hover:text-charcoal'
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled || open ? 'border-b border-line bg-ivory/90 backdrop-blur-md' : 'border-b border-transparent'
      }`}
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <nav aria-label="Primary" className="page flex h-16 items-center justify-between">
        <a
          href="#home"
          aria-label="Back to top"
          className="tap group flex items-center"
        >
          <LogoMark size={38} className="transition-transform duration-300 group-hover:rotate-6" />
        </a>

        {/* Desktop navigation */}
        <ul className="hidden items-center gap-7 lg:flex">
          {links.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={active === s.id ? 'location' : undefined} className={linkCls(s.id)}>
                {s.label}
                {active === s.id && (
                  <motion.span
                    layoutId="nav-indicator"
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-violet"
                    transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                  />
                )}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Button href={site.navCta.href} className="hidden !min-h-10 !px-5 lg:inline-flex">
            {site.navCta.label}
          </Button>

          {/* Mobile / tablet menu toggle */}
          <button
            ref={toggleRef}
            type="button"
            className="tap -mr-2 flex items-center justify-center lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span aria-hidden="true" className="relative block h-3 w-6">
              <span
                className={`absolute left-0 h-px w-6 bg-charcoal transition-all duration-300 ease-editorial ${
                  open ? 'top-1.5 rotate-45' : 'top-0'
                }`}
              />
              <span
                className={`absolute left-0 h-px w-6 bg-charcoal transition-all duration-300 ease-editorial ${
                  open ? 'top-1.5 -rotate-45' : 'top-3'
                }`}
              />
            </span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto bg-ivory lg:hidden"
            style={{ top: 'calc(4rem + env(safe-area-inset-top, 0px))' }}
          >
            <ul className="page flex flex-col py-6">
              {links.map((s, i) => (
                <li key={s.id} className="border-b border-line">
                  <a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={`#${s.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === s.id ? 'location' : undefined}
                    className="tap flex items-baseline justify-between py-4 font-display text-4xl"
                  >
                    <span className={active === s.id ? 'text-violet' : ''}>{s.label}</span>
                    <span className="font-sans text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                  </a>
                </li>
              ))}
              <li className="pt-8">
                <Button href={site.navCta.href} onClick={() => setOpen(false)} arrow className="w-full">
                  {site.navCta.label}
                </Button>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
