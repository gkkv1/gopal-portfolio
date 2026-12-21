import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import type { Project } from '@/lib/types';
import { useProjects } from '@/lib/usePortfolioData';
import { ProjectCover } from './ProjectCover';
import { ProjectLinks } from './ProjectLinks';
import { ProjectModal } from './ProjectModal';

interface ProjectsProps {
  label: string;
  index: number;
}

function FeaturedRow({ project, position, onOpen }: { project: Project; position: number; onOpen: () => void }) {
  const flip = position % 2 === 1;
  const aspect = flip ? 'aspect-[5/4]' : 'aspect-[4/3]';

  return (
    <Reveal>
      <article className="grid-12 items-center gap-y-6 lg:gap-y-0">
        <div
          className={`col-span-4 md:col-span-8 lg:col-span-7 ${
            flip ? 'lg:col-start-6 lg:row-start-1' : 'lg:col-start-1'
          }`}
        >
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Open case study: ${project.name}`}
            className={`group relative block w-full overflow-hidden ${aspect}`}
          >
            <span className="block h-full w-full transition-transform duration-700 ease-editorial group-hover:scale-[1.02]">
              <ProjectCover project={project} />
            </span>
          </button>
        </div>

        <div
          className={`col-span-4 md:col-span-8 lg:col-span-4 ${
            flip ? 'lg:col-start-1 lg:row-start-1' : 'lg:col-start-9'
          }`}
        >
          <p className="eyebrow">{String(position + 1).padStart(2, '0')}</p>
          <h3 className="mt-3 text-balance font-display text-4xl leading-tight md:text-5xl">{project.name}</h3>
          <p className="mt-3 text-base text-muted md:text-lg">{project.tagline}</p>

          <ul aria-label="Technologies" className="mt-5 flex flex-wrap gap-2">
            {project.technologies.slice(0, 5).map((t, i) => (
              <li key={`${t}-${i}`} className="border border-line px-2.5 py-1 text-xs text-charcoal/80">
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Button variant="secondary" arrow onClick={onOpen}>
              View case study
            </Button>
            <ProjectLinks project={project} />
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function CompactCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  return (
    <article className="flex flex-col">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open case study: ${project.name}`}
        className="group block aspect-[16/10] w-full overflow-hidden"
      >
        <span className="block h-full w-full transition-transform duration-700 ease-editorial group-hover:scale-[1.02]">
          <ProjectCover project={project} />
        </span>
      </button>
      <h3 className="mt-4 font-display text-3xl leading-tight">{project.name}</h3>
      <p className="mt-1 text-sm text-muted">{project.tagline}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-5">
        <button
          type="button"
          onClick={onOpen}
          className="tap text-sm font-medium underline underline-offset-4 hover:text-violet"
        >
          Case study
        </button>
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}

export function Projects({ label, index }: ProjectsProps) {
  const { data, isPending, isError, refetch } = useProjects();
  const [selected, setSelected] = useState<Project | null>(null);

  const featured = data?.filter((p) => p.featured) ?? [];
  const others = data?.filter((p) => !p.featured) ?? [];

  return (
    <section id="projects" aria-labelledby="projects-title" className="border-t border-line py-section">
      <div className="page">
        <SectionHeader id="projects-title" index={index} label={label} title="Selected projects" />

        {isPending && (
          <div role="status" aria-live="polite" className="mt-14 space-y-8">
            <div className="aspect-[16/9] animate-pulse bg-line/50 lg:aspect-[21/9]" />
            <span className="sr-only">Loading projects</span>
          </div>
        )}

        {isError && (
          <div role="alert" className="mt-14 border border-line p-6">
            <p>Projects could not be loaded.</p>
            <button type="button" onClick={() => refetch()} className="tap mt-2 underline underline-offset-4">
              Try again
            </button>
          </div>
        )}

        {data && data.length === 0 && <p className="mt-14 text-muted">Projects will appear here.</p>}

        {featured.length > 0 && (
          <div className="mt-14 space-y-20 lg:mt-20 lg:space-y-32">
            {featured.map((p, i) => (
              <FeaturedRow key={p.id} project={p} position={i} onOpen={() => setSelected(p)} />
            ))}
          </div>
        )}

        {others.length > 0 && (
          <div className="mt-24 lg:mt-32">
            <h3 className="eyebrow border-t border-line pt-6">More work</h3>
            <div className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
              {others.map((p) => (
                <Reveal key={p.id}>
                  <CompactCard project={p} onOpen={() => setSelected(p)} />
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>

      {selected && <ProjectModal project={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
