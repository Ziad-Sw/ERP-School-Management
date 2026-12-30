'use client';

import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

/** How long the confirmation stays up before the dialog closes itself. */
const AUTO_CLOSE_MS = 3000;

/**
 * What a notice dialog shows after the request succeeds: the confirmation, then it
 * closes itself, with a close button for anyone who wants to leave sooner.
 */
export function NoticeSentState({
  message,
  closeLabel,
  onClose,
}: {
  message: string;
  closeLabel: string;
  onClose: () => void;
}) {
  // Held in a ref so a parent re-render cannot restart the countdown, and cleared on
  // unmount so it never fires into a dialog that is already gone.
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const timer = window.setTimeout(() => closeRef.current(), AUTO_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div role="status" className="flex flex-col items-center gap-4 py-6 text-center">
      <CheckCircle2 size={40} aria-hidden="true" className="text-brand-500" />
      <p className="text-sm font-bold text-text-color">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="flex cursor-pointer items-center gap-1 rounded-md border border-form-box-border px-4 py-2 text-sm text-text-color transition-colors hover:bg-alpha-brand-16"
      >
        <X size={16} aria-hidden="true" />
        {closeLabel}
      </button>
    </div>
  );
}
