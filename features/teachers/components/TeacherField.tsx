'use client';

import type { ReactNode } from 'react';

/** One read-only label/value box, measured from frame بيانات المدرس. */
export function TeacherField({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value?: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-input border border-form-box-border bg-input-field-fill px-4 py-3">
      <span className="text-brand-500">{icon}</span>
      <span className="shrink-0 text-sm font-bold text-text-color">{label}</span>
      {value !== undefined && <span className="ms-auto text-sm text-gray">{value}</span>}
    </div>
  );
}
