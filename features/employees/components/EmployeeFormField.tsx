'use client';

import type { ReactNode } from 'react';

const BOX_CLASS =
  'flex items-center gap-2 rounded-input border border-form-box-border bg-input-field-fill px-4 py-2.5';

const CONTROL_CLASS =
  'ms-auto h-8 min-w-0 flex-1 bg-transparent text-start text-sm text-gray focus:outline-none';

export interface EmployeeFormFieldProps {
  icon: ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Renders a select instead of a text input. */
  options?: { value: string; label: string }[];
  /** The box holds an uploaded file's name rather than typed text. */
  file?: boolean;
  /** The field's own message, shown under the box in the current locale. */
  error?: string | null;
  onBlur?: () => void;
  type?: 'text' | 'email' | 'tel' | 'password';
}

/** One editable label/value box, measured from frame تعديل بيانات الموظف. */
export function EmployeeFormField({
  icon,
  label,
  value,
  onChange,
  options,
  file = false,
  type = 'text',
  error = null,
  onBlur,
}: EmployeeFormFieldProps) {
  const labelNode = (
    <>
      <span className="text-brand-500">{icon}</span>
      <span className="shrink-0 text-sm font-bold text-text-color">{label}</span>
    </>
  );

  const boxClass = error ? `${BOX_CLASS} border-error-500` : BOX_CLASS;

  if (options) {
    return (
      <label className="block">
        <span className={boxClass}>
          {labelNode}
          <select
            value={value}
            onChange={(event) => onChange(event.target.value)}
            onBlur={onBlur}
            aria-invalid={error ? true : undefined}
            aria-label={label}
            className={CONTROL_CLASS}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </span>
        {error ? <span className="mt-1 block text-xs text-error-500">{error}</span> : null}
      </label>
    );
  }

  return (
    <label className="block">
      <span className={boxClass}>
        {labelNode}
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          aria-invalid={error ? true : undefined}
          aria-label={label}
          readOnly={file}
          className={CONTROL_CLASS}
        />
      </span>
      {error ? <span className="mt-1 block text-xs text-error-500">{error}</span> : null}
    </label>
  );
}
