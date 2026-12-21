import { motion, type Variants } from 'framer-motion';
import heroPortrait from '@/assets/Professional Portrait with Blue Glow.png';
import { OrbitArt } from '@/components/artwork/OrbitArt';
import { Button } from '@/components/ui/Button';
import type { HeroContent } from '@/lib/types';

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.1 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

export function Hero({ hero }: { hero: HeroContent }) {
  return (
    <section id="home" aria-labelledby="hero-title" className="relative overflow-hidden pt-16">
      <div className="page grid-12 items-center gap-y-5 pb-12 pt-4 md:gap-y-8 md:pt-10 lg:min-h-[100svh] lg:gap-y-0 lg:pb-20 lg:pt-8">
        {/* Artwork + portrait: top on mobile (above the fold), left on desktop (faces the text) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="col-span-4 mx-auto w-full max-w-[260px] sm:max-w-[320px] md:col-span-8 md:max-w-[380px] lg:col-span-5 lg:col-start-1 lg:row-start-1 lg:max-w-none"
        >
          <div className="relative aspect-square w-full">
            <OrbitArt className="absolute inset-0" />
            <div className="absolute inset-x-[25%] bottom-[14%] top-[16%] overflow-hidden rounded-t-full border border-charcoal/70 bg-ivory">
              <img
                src={hero.portraitUrl || heroPortrait}
                alt={hero.portraitAlt || hero.name}
                className="h-full w-full object-cover object-top"
                fetchPriority="high"
              />
            </div>
          </div>
        </motion.div>

        {/* Copy: centered under the portrait on mobile, left-aligned on the right column on desktop */}
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="col-span-4 text-center md:col-span-8 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:pl-6 lg:text-left"
        >
          <motion.p variants={rise} className="eyebrow flex items-center justify-center gap-3 lg:justify-start">
            <span aria-hidden="true" className="h-px w-8 bg-violet" />
            {hero.greeting}
          </motion.p>

          <motion.h1
            id="hero-title"
            variants={rise}
            className="mt-3 text-balance font-display text-display-xl lg:mt-5"
          >
            {hero.name}
          </motion.h1>

          <motion.p variants={rise} className="mx-auto mt-3 max-w-xl text-balance font-display text-xl text-charcoal/85 sm:text-2xl md:text-3xl lg:mx-0 lg:mt-6">
            {hero.headline}
          </motion.p>

          <motion.p variants={rise} className="mx-auto mt-4 max-w-lg text-sm text-muted sm:text-base md:text-lg lg:mx-0 lg:mt-6">
            {hero.intro}
          </motion.p>

          <motion.ul variants={rise} aria-label="Roles" className="mt-5 flex flex-wrap justify-center gap-2 lg:mt-8 lg:justify-start">
            {hero.roles.map((role) => (
              <li key={role} className="border border-line px-3 py-1.5 text-xs font-medium tracking-wide text-charcoal/80">
                {role}
              </li>
            ))}
          </motion.ul>

          <motion.div variants={rise} className="mt-6 flex flex-col justify-center gap-3 xs:flex-row lg:mt-10 lg:justify-start">
            <Button href={hero.ctaPrimary.href} arrow>
              {hero.ctaPrimary.label}
            </Button>
            <Button href={hero.ctaSecondary.href} variant="secondary">
              {hero.ctaSecondary.label}
            </Button>
          </motion.div>
        </motion.div>
      </div>

      <div className="page hidden items-center justify-between border-t border-line py-4 lg:flex">
        <a href="#about" className="eyebrow tap flex items-center gap-3 hover:text-charcoal">
          Scroll
          <span aria-hidden="true" className="h-px w-10 bg-charcoal/40" />
        </a>
        <span className="eyebrow">01 / Home</span>
      </div>
    </section>
  );
}
