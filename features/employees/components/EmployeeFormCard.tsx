'use client';

import { Save, X } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';

export interface EmployeeFormCardProps {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  savedLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  saving?: boolean;
  saved?: boolean;
  error?: string | null;
}

/** A titled editable card with إلغاء + تأكيد at its bottom inline end. */
export function EmployeeFormCard({
  title,
  children,
  confirmLabel,
  cancelLabel,
  savedLabel,
  onConfirm,
  onCancel,
  saving = false,
  saved = false,
  error = null,
}: EmployeeFormCardProps) {
  return (
    <section className="rounded-lg-2 border border-stroke bg-white p-6 shadow-card">
      <h2 className="mb-5 text-start text-xl font-bold text-text-color">{title}</h2>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{children}</div>
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
        {error ? <p className="me-auto text-sm text-error-500">{error}</p> : null}
        {saved && !error ? <p className="me-auto text-sm text-brand-500">{savedLabel}</p> : null}
        <Button variant="outline" size="small" iconLeft={<X size={16} />} onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button
          variant="primary"
          size="small"
          iconLeft={<Save size={16} />}
          onClick={onConfirm}
          loading={saving}
        >
          {confirmLabel}
        </Button>
      </div>
    </section>
  );
}
