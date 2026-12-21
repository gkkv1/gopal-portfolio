import { Reveal } from '@/components/ui/Reveal';
import aboutPhoto from '@/assets/profile.png';
import { SectionHeader } from '@/components/ui/SectionHeader';
import type { AboutContent } from '@/lib/types';

interface AboutProps {
  about: AboutContent;
  label: string;
  index: number;
}

export function About({ about, label, index }: AboutProps) {
  return (
    <section id="about" aria-labelledby="about-title" className="border-t border-line py-section">
      <div className="page grid-12 gap-y-14 lg:gap-y-20">
        <div className="col-span-4 md:col-span-8 lg:col-span-12">
          <SectionHeader id="about-title" index={index} label={label} title={label} />
        </div>

        {/* Statement */}
        <Reveal className="col-span-4 md:col-span-5 lg:col-span-6 lg:col-start-7 lg:row-start-2">
          <p className="text-balance font-display text-3xl leading-tight md:text-4xl">{about.intro}</p>
          <p className="mt-8 max-w-xl text-base text-muted md:text-lg">{about.philosophy}</p>
        </Reveal>

        {/* Photograph slot, offset down on large screens for an asymmetric composition */}
        <Reveal className="col-span-4 md:col-span-3 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mt-16">
          <div className="relative mx-auto w-full max-w-xs md:max-w-none">
            <div aria-hidden="true" className="absolute -bottom-3 -right-3 h-full w-full border border-violet/50" />
            <div className="relative aspect-[4/5] overflow-hidden border border-charcoal/70 bg-ivory">
              <img
                src={about.imageUrl || aboutPhoto}
                alt={about.imageAlt || 'Portrait photograph'}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        </Reveal>

        {/* Interests */}
        <Reveal className="col-span-4 md:col-span-4 lg:col-span-5 lg:row-start-3">
          <h3 className="eyebrow">Areas of interest</h3>
          <ol className="mt-5 border-t border-line">
            {about.interests.map((item, i) => (
              <li key={`${item}-${i}`} className="flex items-baseline gap-4 border-b border-line py-4">
                <span className="w-6 shrink-0 text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-display text-2xl">{item}</span>
              </li>
            ))}
          </ol>
        </Reveal>

        {/* Highlights */}
        <Reveal className="col-span-4 md:col-span-4 lg:col-span-6 lg:col-start-7 lg:row-start-3" delay={0.1}>
          <h3 className="eyebrow">Selected highlights</h3>
          <ul className="mt-5 grid gap-px border border-line bg-line">
            {about.highlights.map((h, i) => (
              <li key={`${h.title}-${i}`} className="bg-ivory p-5 md:p-6">
                <p className="font-medium">{h.title}</p>
                <p className="mt-1 text-sm text-muted">{h.text}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
