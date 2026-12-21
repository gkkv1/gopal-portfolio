// Temporary stand-in for sections that are built in the following steps.
export function SectionStub({ id, label, index }: { id: string; label: string; index: number }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="border-t border-line py-section">
      <div className="page">
        <p className="eyebrow">{String(index).padStart(2, '0')} / {label}</p>
        <h2 id={`${id}-title`} className="mt-4 font-display text-display-md">
          {label}
        </h2>
        <p className="mt-4 max-w-md text-muted">Section under construction.</p>
      </div>
    </section>
  );
}
