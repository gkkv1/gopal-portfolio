import type { Project } from '@/lib/types';

/** GitHub / live links. Renders nothing when the project has neither. */
export function ProjectLinks({ project, className = '' }: { project: Project; className?: string }) {
  if (!project.githubUrl && !project.liveUrl) return null;
  const cls = 'tap inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 hover:text-violet';
  return (
    <ul className={`flex flex-wrap gap-x-6 ${className}`}>
      {project.githubUrl && (
        <li>
          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={cls}>
            GitHub<span className="sr-only"> repository for {project.name} (opens in a new tab)</span>
          </a>
        </li>
      )}
      {project.liveUrl && (
        <li>
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={cls}>
            Live demo<span className="sr-only"> of {project.name} (opens in a new tab)</span>
          </a>
        </li>
      )}
    </ul>
  );
}
