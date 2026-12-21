import { About } from './About';
import { Hero } from './Hero';
import { Journey } from './Journey';
import { Navbar } from './Navbar';
import { Projects } from './Projects';
import { SectionStub } from './SectionStub';
import { Skills } from './Skills';
import { Lab } from './Lab';
import { Resume } from './Resume';
import { Contact } from './Contact';
import { Footer } from './Footer';
import { useSiteContent } from '@/lib/useSiteContent';
import { useEffect } from 'react';
import { AskPortfolio } from './AskPortfolio';

export default function Home() {
  const { data: site, isPending, isError, refetch } = useSiteContent();
  const seo = site?.seo;

  useEffect(() => {
    if (seo?.title) document.title = seo.title;
    const setMeta = (selector: string, attribute: 'name' | 'property', key: string, value?: string) => {
      if (!value) return;
      let meta = document.querySelector<HTMLMetaElement>(selector);
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, key);
        document.head.append(meta);
      }
      meta.content = value;
    };
    setMeta('meta[name="description"]', 'name', 'description', seo?.description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', seo?.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', seo?.description);
    setMeta('meta[property="og:image"]', 'property', 'og:image', seo?.imageUrl);
    setMeta('meta[name="twitter:card"]', 'name', 'twitter:card', 'summary_large_image');
  }, [seo]);

  if (isPending) {
    return (
      <div role="status" aria-live="polite" className="grid min-h-[100svh] place-items-center">
        <span className="eyebrow">Loading…</span>
      </div>
    );
  }

  if (isError || !site) {
    return (
      <div role="alert" className="grid min-h-[100svh] place-items-center px-6 text-center">
        <div>
          <p className="font-display text-3xl">Something went wrong loading the site.</p>
          <button type="button" onClick={() => refetch()} className="tap mt-6 underline underline-offset-4">
            Try again
          </button>
        </div>
      </div>
    );
  }

  const enabled = site.sections.filter((s) => s.enabled);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-charcoal focus:px-4 focus:py-2 focus:text-ivory"
      >
        Skip to content
      </a>
      <Navbar site={site} />
      <main id="main">
        {enabled.map((section, i) => {
          const index = i + 1;
          switch (section.id) {
            case 'home':
              return <Hero key={section.id} hero={site.hero} />;
            case 'about':
              return <About key={section.id} about={site.about} label={section.label} index={index} />;
            case 'journey':
              return <Journey key={section.id} label={section.label} index={index} />;
            case 'projects':
              return <Projects key={section.id} label={section.label} index={index} />;
            case 'skills':
              return <Skills key={section.id} label={section.label} index={index} />;
            case 'lab':
              return <Lab key={section.id} label={section.label} index={index} />;
            case 'resume':
              return <Resume key={section.id} label={section.label} index={index} />;
            case 'contact':
              return <Contact key={section.id} content={site.contact} label={section.label} index={index} />;
            default:
              return <SectionStub key={section.id} id={section.id} label={section.label} index={index} />;
          }
        })}
      </main>
      <Footer site={site} />
      <AskPortfolio />
    </>
  );
}
