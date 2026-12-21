import { LogoMark } from '@/components/artwork/LogoMark';
import type { SiteContent } from '@/lib/types';

export function Footer({ site }: { site: SiteContent }) {
  const brand = site.logoText && site.logoText !== '[Logo]' ? site.logoText : '';
  return (
    <footer className="bg-night text-ivory">
      <div className="page flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-ivory/45 md:flex-row md:items-center md:justify-between">
        <span className="flex items-center gap-2.5">
          <LogoMark size={24} inverted />
          <span>© {new Date().getFullYear()}{brand ? ` · ${brand}` : ''}</span>
        </span>
        <a href="#home" className="tap inline-flex items-center hover:text-white">Back to top ↑</a>
      </div>
    </footer>
  );
}