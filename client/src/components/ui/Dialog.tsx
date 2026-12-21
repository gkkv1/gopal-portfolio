import { useEffect, useId, useRef, type ReactNode } from 'react';

interface DialogProps {
  open: boolean;
  eyebrow: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
  contentClassName?: string;
}

/** Native dialog wrapper with focus management, Escape handling and a scroll lock. */
export function Dialog({ open, eyebrow, title, onClose, children, contentClassName = '' }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    if (!dialog.open) dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
      className="m-0 h-full max-h-none w-full max-w-none bg-ivory p-0 text-charcoal backdrop:bg-night/70 md:m-auto md:h-auto md:max-h-[90vh] md:w-[min(56rem,92vw)] open:flex open:flex-col"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-line px-5 py-3 md:px-8">
        <p className="eyebrow">{eyebrow}</p>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="tap -mr-3 flex items-center gap-2 px-3 text-sm font-medium hover:text-violet"
        >
          Close
          <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.4" />
          </svg>
        </button>
      </div>
      <div className={`overflow-y-auto overscroll-contain px-5 pb-10 pt-6 md:px-8 ${contentClassName}`}>
        <h2 id={titleId} className="text-balance font-display text-display-md">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  );
}