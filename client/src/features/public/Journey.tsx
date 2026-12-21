import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { formatPeriod } from '@/lib/format';
import type { ExperienceEntry } from '@/lib/types';
import { useExperience } from '@/lib/useExperience';

interface JourneyProps {
  label: string;
  index: number;
}

function Tag({ children }: { children: string }) {
  return <li className="border border-line px-2.5 py-1 text-xs text-charcoal/80">{children}</li>;
}

function DetailList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h4 className="eyebrow">{title}</h4>
      <ul className="mt-3 space-y-2 text-sm text-charcoal/85">
        {items.map((item, i) => (
          <li key={`${item}-${i}`} className="flex gap-3">
            <span aria-hidden="true" className="mt-2.5 h-px w-3 shrink-0 bg-violet" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Entry({ entry, defaultOpen }: { entry: ExperienceEntry; defaultOpen: boolean }) {
  const hasDetails =
    entry.responsibilities.length > 0 ||
    entry.achievements.length > 0 ||
    entry.technologies.length > 0 ||
    entry.projectLinks.length > 0;

  return (
    <li className="group/entry relative border-l border-line pb-14 pl-6 last:pb-0 lg:grid lg:grid-cols-12 lg:gap-x-6 lg:border-l-0 lg:pb-0 lg:pl-0">
      {/* Mobile / tablet dot */}
      <span
        aria-hidden="true"
        className={`absolute -left-[5px] top-2 h-2.5 w-2.5 rounded-full lg:hidden ${
          entry.isCurrent ? 'bg-violet' : 'border border-charcoal/60 bg-ivory'
        }`}
      />

      <p className="eyebrow lg:col-span-3 lg:pt-2 lg:text-right">
        <time>{formatPeriod(entry.startDate, entry.endDate, entry.isCurrent)}</time>
      </p>

      <article className="relative mt-3 lg:col-span-8 lg:col-start-5 lg:mt-0 lg:border-l lg:border-line lg:pb-14 lg:pl-10 lg:group-last/entry:pb-0">
        {/* Desktop dot sits on the rail */}
        <span
          aria-hidden="true"
          className={`absolute -left-[5px] top-2.5 hidden h-2.5 w-2.5 rounded-full lg:block ${
            entry.isCurrent ? 'bg-violet' : 'border border-charcoal/60 bg-ivory'
          }`}
        />
        <h3 className="font-display text-3xl leading-tight md:text-4xl">{entry.title}</h3>
        <p className="mt-1 text-base font-medium text-muted">{entry.organization}</p>
        <p className="mt-4 max-w-2xl text-base text-charcoal/85">{entry.description}</p>

        {hasDetails && (
          <details open={defaultOpen} className="group mt-6 border-t border-line">
            <summary className="tap flex cursor-pointer list-none items-center justify-between py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
              <span>
                <span className="group-open:hidden">Show details</span>
                <span className="hidden group-open:inline">Hide details</span>
              </span>
              <span
                aria-hidden="true"
                className="relative block h-3 w-3 before:absolute before:left-0 before:top-1/2 before:h-px before:w-3 before:bg-charcoal after:absolute after:left-1/2 after:top-0 after:h-3 after:w-px after:bg-charcoal after:transition-transform after:duration-300 group-open:after:scale-y-0"
              />
            </summary>

            <div className="grid gap-8 pb-2 pt-3 md:grid-cols-2">
              <DetailList title="Responsibilities" items={entry.responsibilities} />
              <DetailList title="Achievements" items={entry.achievements} />
              {entry.technologies.length > 0 && (
                <div className="md:col-span-2">
                  <h4 className="eyebrow">Technologies</h4>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {entry.technologies.map((t, i) => (
                      <Tag key={`${t}-${i}`}>{t}</Tag>
                    ))}
                  </ul>
                </div>
              )}
              {entry.projectLinks.length > 0 && (
                <div className="md:col-span-2">
                  <h4 className="eyebrow">Related projects</h4>
                  <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    {entry.projectLinks.map((l) => (
                      <li key={l.href}>
                        <a href={l.href} className="underline underline-offset-4 hover:text-violet">
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </details>
        )}
      </article>
    </li>
  );
}

export function Journey({ label, index }: JourneyProps) {
  const { data, isPending, isError, refetch } = useExperience();

  return (
    <section id="journey" aria-labelledby="journey-title" className="border-t border-line py-section">
      <div className="page">
        <SectionHeader id="journey-title" index={index} label={label} title="Professional journey" />

        <div className="mt-14 lg:mt-20">
          {isPending && (
            <div role="status" aria-live="polite" className="space-y-6">
              {[0, 1].map((i) => (
                <div key={i} className="h-28 animate-pulse bg-line/50" />
              ))}
              <span className="sr-only">Loading experience</span>
            </div>
          )}

          {isError && (
            <div role="alert" className="border border-line p-6">
              <p>Experience could not be loaded.</p>
              <button type="button" onClick={() => refetch()} className="tap mt-2 underline underline-offset-4">
                Try again
              </button>
            </div>
          )}

          {data && data.length === 0 && <p className="text-muted">Experience entries will appear here.</p>}

          {data && data.length > 0 && (
            <Reveal>
              <ol>
                {data.map((entry, i) => (
                  <Entry key={entry.id} entry={entry} defaultOpen={i === 0} />
                ))}
              </ol>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
