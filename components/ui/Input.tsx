'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useLocale } from 'next-intl';
import { forwardRef, useState } from 'react';

import { cn } from '@/lib/utils';

type InputType = 'text' | 'password' | 'tel' | 'email';

export type InputProps = {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  type?: InputType;
  error?: string | null;
  disabled?: boolean;
  icon?: React.ReactNode;
  name?: string;
  id?: string;
  autoComplete?: string;
  required?: boolean;
  dir?: 'rtl' | 'ltr';
  showPasswordToggle?: boolean;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
  onBlur?: () => void;
};

/**
 * The dashboard field. The leading icon and the password toggle share one 2rem
 * box inset 0.55rem from the field's inline edge, so both sit on its vertical
 * centre and mirror with the document direction; the text keeps the same gap
 * from either. Text direction follows the document unless `dir` says otherwise.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      value = '',
      onChange,
      placeholder,
      type = 'text',
      error,
      disabled = false,
      icon,
      name,
      id,
      autoComplete,
      required = false,
      dir,
      showPasswordToggle = false,
      showPasswordLabel = 'Show password',
      hidePasswordLabel = 'Hide password',
      onBlur,
    },
    ref
  ) {
    const locale = useLocale();
    const resolvedDir = dir ?? (locale === 'ar' ? 'rtl' : 'ltr');

    const [isFocused, setIsFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const hasError = Boolean(error);
    const isActive = isFocused || value.length > 0;
    const isToggleable = type === 'password' && showPasswordToggle;
    const resolvedType = isToggleable && showPassword ? 'text' : type;

    let borderClass = 'border-stroke';
    let stateClass = 'text-gray';
    if (hasError) {
      borderClass = 'border-error-500';
      stateClass = 'text-error-500';
    } else if (isActive) {
      borderClass = 'border-brand-500';
      stateClass = 'text-brand-500';
    }

    const controlBox =
      'absolute top-1/2 flex h-[2rem] w-[2rem] -translate-y-1/2 items-center justify-center';

    return (
      <div className="w-full">
        <div className="relative">
          <input
            ref={ref}
            id={id}
            name={name}
            type={resolvedType}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={placeholder}
            disabled={disabled}
            required={required}
            autoComplete={autoComplete}
            dir={resolvedDir}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
              setIsFocused(false);
              onBlur?.();
            }}
            className={cn(
              'h-14 w-full rounded-input border bg-input-field-fill text-start',
              'placeholder:text-gray focus:outline-none disabled:opacity-50',
              borderClass,
              stateClass,
              icon ? (isToggleable ? 'ps-4 pe-[2.9rem]' : 'ps-[2.9rem] pe-4') : 'px-4'
            )}
          />
          {isToggleable && (
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? hidePasswordLabel : showPasswordLabel}
              aria-pressed={showPassword}
              className={cn(
                controlBox,
                'end-[0.55rem] rounded-full transition-colors hover:bg-alpha-brand-16',
                stateClass
              )}
            >
              {icon ?? (showPassword ? <EyeOff /> : <Eye />)}
            </button>
          )}
          {icon && !isToggleable && (
            <span
              className={cn(controlBox, 'pointer-events-none start-[0.55rem]', stateClass)}
            >
              {icon}
            </span>
          )}
        </div>
        {hasError && (
          <p className="mt-1 text-end text-sm text-error-500">{error}</p>
        )}
      </div>
    );
  }
);
