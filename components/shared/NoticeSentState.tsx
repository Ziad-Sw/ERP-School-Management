'use client';

import { CheckCircle2, X } from 'lucide-react';

/**
 * What a notice dialog shows after the request succeeds: the confirmation and a
 * way out, instead of closing silently.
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
