'use client';

import type { ReactNode } from 'react';

/** One read-only label/value box, measured from frame بيانات الموظف. */
export function EmployeeField({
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
      {value !== undefined && (
        <span dir="auto" className="ms-auto text-sm text-gray">
          {value}
        </span>
      )}
    </div>
  );
}
