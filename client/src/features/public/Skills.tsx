import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useSkills } from '@/lib/usePortfolioData';

export function Skills({ label, index }: { label: string; index: number }) {
  const { data, isPending, isError, refetch } = useSkills();

  return (
    <section id="skills" aria-labelledby="skills-title" className="border-t border-line py-section">
      <div className="page">
        <SectionHeader id="skills-title" index={index} label={label} title="Skills and technology" />

        <div className="mt-14 lg:mt-20">
          {isPending && (
            <div role="status" aria-live="polite" className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 animate-pulse bg-line/50" />
              ))}
              <span className="sr-only">Loading skills</span>
            </div>
          )}

          {isError && (
            <div role="alert" className="border border-line p-6">
              <p>Skills could not be loaded.</p>
              <button type="button" onClick={() => refetch()} className="tap mt-2 underline underline-offset-4">
                Try again
              </button>
            </div>
          )}

          {data && data.length === 0 && <p className="text-muted">Skills will appear here.</p>}

          {data && data.length > 0 && (
            <ul className="border-t border-charcoal/70">
              {data.map((category, i) => (
                <li key={category.id} className="border-b border-line">
                  <Reveal className="grid-12 gap-y-4 py-7 md:py-9">
                    <h3 className="col-span-4 flex items-baseline gap-4 md:col-span-8 lg:col-span-4">
                      <span className="w-6 shrink-0 text-xs text-muted">{String(i + 1).padStart(2, '0')}</span>
                      <span className="font-display text-2xl md:text-3xl">{category.name}</span>
                    </h3>
                    <ul
                      aria-label={`${category.name} technologies`}
                      className="col-span-4 flex flex-wrap gap-x-6 gap-y-2 pl-10 md:col-span-8 lg:col-span-8 lg:col-start-5 lg:pl-0"
                    >
                      {category.items.map((item, j) => (
                        <li key={`${item.name}-${j}`} className="text-base text-charcoal/85 md:text-lg">
                          {item.name}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
