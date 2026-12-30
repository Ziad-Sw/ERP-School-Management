'use client';

import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/Button';

/**
 * A yes/no dialog for an action that cannot be taken back. The cancel button
 * takes focus first, Escape closes, and the confirm button carries the tone of
 * the action it commits.
 */
export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = 'primary',
  isPending = false,
  onConfirm,
  onCancel,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  tone?: 'primary' | 'danger';
  isPending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-text-color/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        className="w-full max-w-[26rem] rounded-md bg-white p-6"
      >
        <h2 id="confirm-dialog-title" className="text-start text-lg font-bold text-text-color">
          {title}
        </h2>
        <p id="confirm-dialog-description" className="mt-2 text-start text-sm text-gray">
          {description}
        </p>

        <div className="mt-6 flex justify-start gap-3">
          <Button
            type="button"
            variant={tone}
            size="medium"
            loading={isPending}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
          <Button ref={cancelRef} type="button" variant="outline" size="medium" onClick={onCancel}>
            {cancelLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
