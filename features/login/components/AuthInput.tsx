'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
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
 *
 * The leading icon and the password toggle share one 1.9rem box inset 0.6rem
 * from each edge, so the two sit on the field's vertical centre, mirror with
 * the document direction, and leave the text the same gap on both sides. Both
 * are drawn at --icon-md, the same step the field's own text sits against.
 * The box is lifted by 0.1rem because the placeholder's ink sits a hair below
 * the geometric centre in both scripts, so the glyphs read level with it.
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
  const t = useTranslations('Login');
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
              ? 'h-[2.7rem] rounded-input border px-4 text-[0.75rem]'
              : 'h-[3.4rem] rounded-sm border-2 px-4 text-[0.75rem]',
            isPill ? 'font-plex-sans' : '',
            hasError
              ? 'border-error-500'
              : isPill
                ? 'border-stroke focus:border-brand-500'
                : 'border-form-input-border focus:border-brand-300',
            icon && 'ps-[2.75rem]',
            isPassword && 'pe-[2.75rem]',
            'text-start'
          )}
        />
        {icon && (
          <span className="pointer-events-none absolute start-[0.6rem] top-[calc(50%+0.1rem)] flex h-[1.9rem] w-[1.9rem] -translate-y-1/2 items-center justify-center text-gray">
            {icon}
          </span>
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? t('common.hidePassword') : t('common.showPassword')}
            aria-pressed={revealed}
            className="absolute end-[0.6rem] top-[calc(50%+0.1rem)] flex h-[1.9rem] w-[1.9rem] -translate-y-1/2 items-center justify-center rounded-full text-gray transition-colors hover:bg-alpha-brand-16"
          >
            {revealed ? <EyeOff /> : <Eye />}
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
