'use client';

import { X } from 'lucide-react';
import { useEffect, useId } from 'react';

import { Button } from '@/components/ui/Button';

/**
 * The shell every "add" dialog on the school setup step uses: a titled panel
 * over the page, a scrollable body, an error line, and save / cancel. Escape
 * and the close button cancel, the form submits on Enter.
 */
export function FormDialog({
  title,
  description,
  saveLabel,
  cancelLabel,
  closeLabel,
  error,
  saving = false,
  onSave,
  onCancel,
  children,
}: {
  title: string;
  description?: string;
  saveLabel: string;
  cancelLabel: string;
  closeLabel: string;
  error?: string | null;
  saving?: boolean;
  onSave: () => void;
  onCancel: () => void;
  children: React.ReactNode;
}) {
  const titleId = useId();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text-color/40 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onSubmit={(event) => {
          event.preventDefault();
          onSave();
        }}
        className="relative max-h-[90vh] w-full max-w-[36rem] overflow-y-auto rounded-md bg-white p-6"
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label={closeLabel}
          className="absolute start-4 top-4 cursor-pointer text-gray transition-opacity hover:opacity-70"
        >
          <X size={20} />
        </button>

        <h2 id={titleId} className="text-start text-lg font-bold text-text-color">
          {title}
        </h2>
        {description ? <p className="mt-1 text-start text-sm text-gray">{description}</p> : null}

        <div className="mt-5">{children}</div>

        {error ? (
          <p role="alert" className="mt-4 text-start text-sm text-error-500">
            {error}
          </p>
        ) : null}

        <div className="mt-6 flex justify-start gap-3">
          <Button type="submit" variant="primary" size="medium" loading={saving}>
            {saveLabel}
          </Button>
          <Button type="button" variant="outline" size="medium" onClick={onCancel}>
            {cancelLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}
