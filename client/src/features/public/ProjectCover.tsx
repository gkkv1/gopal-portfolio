import type { Project } from '@/lib/types';

/** Cover image, or a labelled geometric slot until a real image is uploaded. */
export function ProjectCover({ project }: { project: Project }) {
  if (project.coverUrl) {
    return (
      <img
        src={project.coverUrl}
        alt={project.coverAlt ?? ''}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
      />
    );
  }
  return (
    <div className="relative flex h-full w-full items-end overflow-hidden border border-line bg-ivory p-4">
      <svg
        aria-hidden="true"
        viewBox="0 0 400 300"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full text-charcoal/15"
        fill="none"
        stroke="currentColor"
      >
        <line x1="0" y1="75" x2="400" y2="75" />
        <line x1="0" y1="225" x2="400" y2="225" />
        <line x1="100" y1="0" x2="100" y2="300" />
        <line x1="300" y1="0" x2="300" y2="300" />
        <ellipse cx="200" cy="150" rx="170" ry="60" transform="rotate(-18 200 150)" stroke="#7258F5" strokeOpacity="0.5" />
        <circle cx="200" cy="150" r="70" stroke="#3978F6" strokeOpacity="0.4" />
      </svg>
      <span className="eyebrow relative">Cover image slot</span>
    </div>
  );
}
