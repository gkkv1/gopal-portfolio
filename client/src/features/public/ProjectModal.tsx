import type { Project } from '@/lib/types';
import { Dialog } from '@/components/ui/Dialog';
import { ProjectCover } from './ProjectCover';
import { ProjectLinks } from './ProjectLinks';

function Block({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h3 className="eyebrow">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm text-charcoal/90 md:text-base">
        {items.map((item, i) => (
          <li key={`${item}-${i}`} className="flex gap-3">
            <span aria-hidden="true" className="mt-3 h-px w-3 shrink-0 bg-violet" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function ProjectModal({ project, onClose }: { project: Project; onClose: () => void }) {
  return (
    <Dialog open eyebrow="Case study" title={project.name} onClose={onClose}>
      <p className="mt-2 text-lg text-muted">{project.tagline}</p>
      <div className="mt-6 aspect-[16/9] w-full">
        <ProjectCover project={project} />
      </div>
      <p className="mt-8 max-w-2xl text-base md:text-lg">{project.description}</p>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <Block title="Key features" items={project.features} />
        <Block title="Engineering challenges" items={project.challenges} />
        <Block title="Solutions" items={project.solutions} />
        <Block title="Outcomes" items={project.outcomes} />
      </div>
      {project.technologies.length > 0 && (
        <div className="mt-8">
          <h3 className="eyebrow">Technology</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {project.technologies.map((technology, i) => (
              <li key={`${technology}-${i}`} className="border border-line px-2.5 py-1 text-xs">{technology}</li>
            ))}
          </ul>
        </div>
      )}
      <ProjectLinks project={project} className="mt-8" />
    </Dialog>
  );
}