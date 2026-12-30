'use client';

import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import type { EnrollmentStatus } from '../types';

const BOX_CLASS =
  'rounded-input border border-form-box-border bg-input-field-fill px-4 py-2.5 text-sm';

export interface EnrollmentCardProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
}

/** A titled enrollment card with its icon tile, measured from frames 3-20968 and 3-21224. */
export function EnrollmentCard({ title, icon, children }: EnrollmentCardProps) {
  return (
    <section className="rounded-lg-2 border border-stroke bg-white p-6 shadow-card">
      <h2 className="mb-5 flex items-center gap-2 text-start text-xl font-bold text-text-color">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-alpha-brand-16 text-brand-500">
          {icon}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** A stacked label with a read-only box under it (الاستثناءات card). */
export function EnrollmentStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold text-text-color">{label}</p>
      <p className={cn(BOX_CLASS, 'min-h-10 whitespace-pre-line text-gray')}>{value}</p>
    </div>
  );
}

export interface EnrollmentInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  multiline?: boolean;
  rows?: number;
}

/** A stacked label with an editable box under it (frames 3-21224). */
export function EnrollmentInput({
  label,
  value,
  onChange,
  multiline = false,
  rows = 3,
}: EnrollmentInputProps) {
  const controlClass =
    'w-full bg-transparent text-sm text-gray focus:outline-none';

  return (
    <label className="block space-y-2">
      <span className="block text-sm font-bold text-text-color">{label}</span>
      <span className={cn(BOX_CLASS, 'flex')}>
        {multiline ? (
          <textarea
            value={value}
            rows={rows}
            onChange={(event) => onChange(event.target.value)}
            aria-label={label}
            className={cn(controlClass, 'resize-none leading-6')}
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-label={label}
            className={controlClass}
          />
        )}
      </span>
    </label>
  );
}

const STATUS_CLASS: Record<EnrollmentStatus, string> = {
  active: 'bg-finance-500/16 text-finance-500',
  suspended: 'bg-error-500/16 text-error-500',
};

const STATUS_DOT: Record<EnrollmentStatus, string> = {
  active: 'bg-finance-500',
  suspended: 'bg-error-500',
};

/** The حالة القيد pill, shared by the enrollment cards and its history table. */
export function EnrollmentStatusPill({
  status,
  label,
}: {
  status: EnrollmentStatus;
  label: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold',
        STATUS_CLASS[status]
      )}
    >
      {label}
      <span aria-hidden="true" className={cn('h-2 w-2 rounded-full', STATUS_DOT[status])} />
    </span>
  );
}
