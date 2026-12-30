'use client';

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
  onBlur?: () => void;
};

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
      dir = 'rtl',
      showPasswordToggle = false,
      onBlur,
    },
    ref
  ) {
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
            dir={dir}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
              setIsFocused(false);
              onBlur?.();
            }}
            className={cn(
              'w-full h-14 pr-12 pl-4 rounded-2xl bg-input-field-fill border',
              borderClass,
              stateClass,
              'placeholder:text-gray focus:outline-none disabled:opacity-50'
            )}
          />
          {icon &&
            (isToggleable ? (
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                tabIndex={-1}
                aria-label={showPassword ? 'إخفاء كلمة السر' : 'إظهار كلمة السر'}
                className={cn(
                  'absolute right-4 top-1/2 -translate-y-1/2',
                  stateClass
                )}
              >
                {icon}
              </button>
            ) : (
              <span
                className={cn(
                  'absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none',
                  stateClass
                )}
              >
                {icon}
              </span>
            ))}
        </div>
        {hasError && (
          <p className="mt-1 text-sm text-error-500 text-right">{error}</p>
        )}
      </div>
    );
  }
);
