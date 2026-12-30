'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useState } from 'react';

import { cn } from '@/lib/utils';

type AuthInputProps = {
  id: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  type?: 'text' | 'password' | 'tel';
  label?: string;
  helper?: string;
  error?: string | null;
  icon?: React.ReactNode;
  autoComplete?: string;
  inputMode?: 'text' | 'numeric' | 'tel';
  maxLength?: number;
  variant?: 'pill' | 'boxed';
  className?: string;
};

/**
 * Auth field. `pill` is the login card field (54px, radius 27, 1px stroke);
 * `boxed` is the school-setup field (68px, radius 8, 2px border, label above).
 * Icons sit on the inline-start edge, the password toggle on the inline-end
 * edge, so both mirror with the document direction.
 */
export function AuthInput({
  id,
  name,
  value,
  onChange,
  onBlur,
  placeholder,
  type = 'text',
  label,
  helper,
  error,
  icon,
  autoComplete,
  inputMode,
  maxLength,
  variant = 'pill',
  className,
}: AuthInputProps) {
  const locale = useLocale();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const [revealed, setRevealed] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword && revealed ? 'text' : type;
  const hasError = Boolean(error);

  const isPill = variant === 'pill';

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <label
          htmlFor={id}
          className="mb-2 block text-start text-[0.75rem] font-medium text-text-color"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={id}
          name={name ?? id}
          type={resolvedType}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          aria-invalid={hasError}
          dir={dir}
          className={cn(
            'w-full bg-input-field-fill text-text-color placeholder:text-auth-placeholder focus:outline-none',
            isPill
              ? 'h-[2.7rem] rounded-pill border px-4 text-[0.75rem]'
              : 'h-[3.4rem] rounded-sm border-2 px-4 text-[0.75rem]',
            isPill ? 'font-plex-sans' : '',
            hasError
              ? 'border-error-500'
              : isPill
                ? 'border-stroke focus:border-brand-500'
                : 'border-form-input-border focus:border-brand-300',
            icon && 'ps-12',
            isPassword && 'pe-12',
            'text-start'
          )}
        />
        {icon && (
          <span className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-gray">
            {icon}
          </span>
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            tabIndex={-1}
            aria-label={revealed ? 'hide password' : 'show password'}
            className="absolute end-4 top-1/2 -translate-y-1/2 text-gray transition-opacity hover:opacity-70"
          >
            {revealed ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {helper && !hasError && (
        <p className="mt-1 text-start text-xs text-gray">{helper}</p>
      )}
      {hasError && (
        <p className="mt-1 text-start text-xs text-error-500">{error}</p>
      )}
    </div>
  );
}
