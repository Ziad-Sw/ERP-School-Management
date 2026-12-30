'use client';

import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { useLocale } from 'next-intl';
import type { ReactNode } from 'react';

import { Button } from '@/components/ui/Button';

export interface ProfileFieldProps {
  icon: ReactNode;
  label: string;
  value?: string;
  /** Replaces the plain value text, for boxes that hold a pill or other node. */
  valueNode?: ReactNode;
  /** The academic card renders its boxes as link rows with a trailing chevron. */
  onOpen?: () => void;
}

/** One read-only label/value box, measured from frames 3-19969 and 3-20200. */
export function ProfileField({ icon, label, value, valueNode, onOpen }: ProfileFieldProps) {
  const locale = useLocale();
  // A row that opens points outwards: towards the inline-end of the reading direction.
  const OpenIcon = locale === 'ar' ? ChevronLeft : ChevronRight;

  const content = (
    <>
      <span className="text-brand-500">{icon}</span>
      <span className="text-sm font-bold text-text-color">{label}</span>
      {valueNode !== undefined ? (
        <span className="ms-auto">{valueNode}</span>
      ) : (
        value !== undefined && <span className="ms-auto text-sm text-gray">{value}</span>
      )}
      {onOpen && (
        <OpenIcon aria-hidden="true" className="ms-auto text-gray" />
      )}
    </>
  );

  if (onOpen) {
    return (
      <button
        type="button"
        onClick={onOpen}
        className="flex items-center gap-2 rounded-input border border-form-box-border bg-input-field-fill px-4 py-3 text-start transition-colors hover:bg-alpha-brand-16"
      >
        {content}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2 rounded-input border border-form-box-border bg-input-field-fill px-4 py-3">
      {content}
    </div>
  );
}

export interface ProfileCardProps {
  title: string;
  editLabel: string;
  onEdit: () => void;
  children: ReactNode;
}

/** A titled card with a تعديل button at its bottom inline end. */
export function ProfileCard({ title, editLabel, onEdit, children }: ProfileCardProps) {
  return (
    <section className="rounded-lg-2 border border-stroke bg-white p-6 shadow-card">
      <h2 className="mb-5 text-start text-xl font-bold text-text-color">{title}</h2>
      <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">{children}</div>
      <div className="mt-5 flex justify-end">
        <Button variant="outline" size="small" iconLeft={<Pencil />} onClick={onEdit}>
          {editLabel}
        </Button>
      </div>
    </section>
  );
}
