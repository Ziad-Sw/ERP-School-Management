'use client';

import { ChevronLeft, ChevronRight, Save, X } from 'lucide-react';
import { useLocale } from 'next-intl';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

const BOX_CLASS =
  'flex items-center gap-2 rounded-input border border-form-box-border bg-input-field-fill px-4 py-2.5';

export interface EditFieldProps {
  icon: ReactNode;
  label: string;
  value: string;
  onChange?: (value: string) => void;
  /** Renders a select instead of a text input. */
  options?: { value: string; label: string }[];
  /** Renders the box as a link row with a trailing chevron. */
  onOpen?: () => void;
  /** The row's target page is not built yet, so the row is not clickable. */
  waiting?: boolean;
  type?: 'text' | 'email' | 'tel';
}

/** One editable label/value box, measured from frame 3-20200. */
export function EditField({
  icon,
  label,
  value,
  onChange,
  options,
  onOpen,
  waiting = false,
  type = 'text',
}: EditFieldProps) {
  const locale = useLocale();
  // A row that opens points outwards: towards the inline-end of the reading direction.
  const OpenIcon = locale === 'ar' ? ChevronLeft : ChevronRight;

  const labelNode = (
    <>
      <span className="text-brand-500">{icon}</span>
      <span className="shrink-0 text-sm font-bold text-text-color">{label}</span>
    </>
  );

  if (onOpen || waiting) {
    return (
      <button
        type="button"
        onClick={onOpen}
        disabled={waiting}
        title={waiting ? label : undefined}
        className={cn(
          BOX_CLASS,
          'w-full text-start transition-colors hover:bg-alpha-brand-16 disabled:cursor-default disabled:opacity-60 disabled:hover:bg-input-field-fill'
        )}
      >
        {labelNode}
        <OpenIcon aria-hidden="true" className="ms-auto text-gray" />
      </button>
    );
  }

  const controlClass =
    'ms-auto h-8 min-w-0 flex-1 bg-transparent text-start text-sm text-gray focus:outline-none';

  if (options) {
    return (
      <label className={BOX_CLASS}>
        {labelNode}
        <select
          value={value}
          onChange={(event) => onChange?.(event.target.value)}
          aria-label={label}
          className={controlClass}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <label className={BOX_CLASS}>
      {labelNode}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        aria-label={label}
        className={controlClass}
      />
    </label>
  );
}

export interface EditCardProps {
  title: string;
  /** Fields per row; the enrollment cards are laid out in two or three columns. */
  columns?: 2 | 3;
  saveLabel: string;
  cancelLabel: string;
  savedLabel: string;
  onSave: () => void;
  onCancel: () => void;
  saving?: boolean;
  saved?: boolean;
  error?: string | null;
  saveDisabled?: boolean;
  children: ReactNode;
}

/** A titled card with إلغاء + حفظ التعديل at its bottom inline end (frame 3-20200). */
export function EditCard({
  title,
  columns = 3,
  saveLabel,
  cancelLabel,
  savedLabel,
  onSave,
  onCancel,
  saving = false,
  saved = false,
  error = null,
  saveDisabled = false,
  children,
}: EditCardProps) {
  return (
    <section className="rounded-lg-2 border border-stroke bg-white p-6 shadow-card">
      <h2 className="mb-5 text-start text-xl font-bold text-text-color">{title}</h2>
      <div
        className={cn(
          'grid gap-4 lg:grid-cols-2',
          columns === 3 && 'xl:grid-cols-3'
        )}
      >
        {children}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
        {error ? <p className="me-auto text-sm text-error-500">{error}</p> : null}
        {saved && !error ? <p className="me-auto text-sm text-brand-500">{savedLabel}</p> : null}
        <Button variant="outline" size="small" iconLeft={<X />} onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button
          variant="primary"
          size="small"
          iconLeft={<Save />}
          onClick={onSave}
          disabled={saveDisabled}
          loading={saving}
        >
          {saveLabel}
        </Button>
      </div>
    </section>
  );
}
