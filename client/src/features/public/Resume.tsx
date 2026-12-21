import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useResume } from '@/lib/useResume';

export function Resume({ label, index }: { label: string; index: number }) {
  const { data, isPending, isError, refetch } = useResume();
  const [previewOpen, setPreviewOpen] = useState(false);
  const available = Boolean(data?.available && data.previewUrl && data.downloadUrl);

  return (
    <section id="resume" aria-labelledby="resume-title" className="border-t border-line py-section">
      <div className="page grid-12 gap-y-8">
        <div className="col-span-4 md:col-span-8 lg:col-span-7">
          <SectionHeader id="resume-title" index={index} label={label} title="A closer look at my experience" />
        </div>
        <div className="col-span-4 flex flex-col items-start justify-end md:col-span-8 lg:col-span-5 lg:items-end">
          {isPending && <p role="status" className="text-sm text-muted">Checking resume availability…</p>}
          {isError && <div role="alert"><p className="text-sm">Resume information is unavailable.</p><button onClick={() => refetch()} className="tap mt-2 text-sm underline">Try again</button></div>}
          {!isPending && !isError && (
            <>
              <p className="mb-5 text-sm text-muted">{available ? data?.filename : 'A resume has not been published yet.'}</p>
              <div className="flex flex-wrap gap-3">
                <Button variant="secondary" disabled={!available} onClick={() => setPreviewOpen(true)}>Preview CV</Button>
                {available ? (
                  <Button href={data!.downloadUrl!}>Download CV</Button>
                ) : (
                  <Button disabled>Download CV</Button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      <Dialog open={previewOpen} eyebrow="Resume preview" title={data?.filename ?? 'Resume'} onClose={() => setPreviewOpen(false)} contentClassName="min-h-[65vh]">
        {data?.previewUrl ? <iframe title="Resume PDF preview" src={data.previewUrl} className="mt-6 h-[65vh] w-full border border-line" /> : <p className="mt-6 text-muted">No resume preview is available.</p>}
      </Dialog>
    </section>
  );
}