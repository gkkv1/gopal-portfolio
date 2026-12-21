import { Reveal } from '@/components/ui/Reveal';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useLabItems } from '@/lib/useLabItems';

export function Lab({ label, index }: { label: string; index: number }) {
  const { data, isPending, isError, refetch } = useLabItems();

  return (
    <section id="lab" aria-labelledby="lab-title" className="border-t border-line py-section">
      <div className="page">
        <SectionHeader id="lab-title" index={index} label={label} title="Ideas in progress" />
        <p className="mt-5 max-w-xl text-muted">A working space for experiments, prototypes and technical explorations.</p>
        {isPending && <p role="status" className="mt-12 text-sm text-muted">Loading experiments…</p>}
        {isError && <div role="alert" className="mt-12"><p>Experiments could not be loaded.</p><button className="tap mt-2 underline" onClick={() => refetch()}>Try again</button></div>}
        {data?.length === 0 && <p className="mt-12 text-muted">Experiments will appear here when published.</p>}
        {data && data.length > 0 && (
          <div className="mt-12 grid gap-8 border-t border-line md:grid-cols-2 lg:grid-cols-3">
            {data.map((item, i) => (
              <Reveal key={item.id} className="border-b border-line py-6">
                <p className="eyebrow">{String(i + 1).padStart(2, '0')} / {item.category}</p>
                <h3 className="mt-4 font-display text-3xl">{item.title}</h3>
                <p className="mt-3 text-sm text-muted">{item.description}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {item.technologies.map((technology, j) => <li key={`${technology}-${j}`} className="border border-line px-2 py-1 text-xs">{technology}</li>)}
                </ul>
                {item.href && <a href={item.href} target="_blank" rel="noreferrer" className="tap mt-4 inline-flex items-center text-sm underline underline-offset-4">Explore project</a>}
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}