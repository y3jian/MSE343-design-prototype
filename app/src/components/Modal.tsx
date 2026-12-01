import { useEffect, useRef, type ReactNode } from 'react';

/** Overlay dialog (Figma: "Open overlay" interactions). Closes on Escape and backdrop click. */
export function Modal({ open, onClose, labelledBy, width = 600, children }: { open: boolean; onClose: () => void; labelledBy: string; width?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.querySelector<HTMLElement>('button, [href], input')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={labelledBy} className="modal" style={{ width }}>
        {children}
      </div>
    </div>
  );
}
