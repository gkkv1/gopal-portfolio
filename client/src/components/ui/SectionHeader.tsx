import type { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface SectionHeaderProps {
  id: string;
  index: number;
  label: string;
  title: ReactNode;
  /** Light text for dark sections. */
  inverted?: boolean;
}

export function SectionHeader({ id, index, label, title, inverted = false }: SectionHeaderProps) {
  return (
    <Reveal>
      <p className={`eyebrow flex items-center gap-3 ${inverted ? '!text-ivory/60' : ''}`}>
        <span aria-hidden="true" className="h-px w-8 bg-violet" />
        {String(index).padStart(2, '0')} / {label}
      </p>
      <h2 id={id} className="mt-5 max-w-3xl text-balance font-display text-display-lg">
        {title}
      </h2>
    </Reveal>
  );
}
