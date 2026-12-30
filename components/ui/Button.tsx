'use client';

import { forwardRef } from 'react';

import { cn } from '@/lib/utils';

export type ButtonVariant =
  | 'primary'
  | 'success'
  | 'info'
  | 'outline'
  | 'danger';

export type ButtonSize = 'large' | 'medium' | 'small';

export type ButtonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-brand-500 text-text-color-a-button',
  success: 'bg-finance-500 text-text-color-a-button',
  info: 'bg-blue-500 text-text-color-a-button',
  outline: 'bg-transparent border border-brand-500 text-brand-500',
  danger: 'bg-error-500 text-text-color-a-button',
};

const HOVER_CLASSES: Record<ButtonVariant, string> = {
  primary: 'hover:bg-brand-600',
  success: 'hover:brightness-95',
  info: 'hover:bg-blue-600',
  outline: 'hover:bg-alpha-brand-16',
  danger: 'hover:brightness-95',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  large: 'h-14 px-6 text-xl gap-2',
  medium: 'h-12 px-5 text-base gap-1.5',
  small: 'h-10 px-4 text-sm gap-1',
};

/* Spinner and icon slot share the button's icon step, so a spinner and a glyph
 * read at the same weight inside the same button size. */
const SPINNER_SIZES: Record<ButtonSize, string> = {
  large: 'size-[var(--icon-lg)]',
  medium: 'size-[var(--icon-md)]',
  small: 'size-[var(--icon-sm)]',
};

const ICON_WRAPPER_SIZES: Record<ButtonSize, string> = {
  large: 'size-[var(--icon-lg)]',
  medium: 'size-[var(--icon-md)]',
  small: 'size-[var(--icon-sm)]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = 'primary',
      size = 'medium',
      children,
      iconLeft,
      iconRight,
      type = 'button',
      disabled = false,
      loading = false,
      fullWidth = false,
      onClick,
      className = '',
    },
    ref
  ) {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        onClick={onClick}
        className={cn(
          'inline-flex items-center justify-center font-bold rounded-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          !isDisabled && HOVER_CLASSES[variant],
          fullWidth && 'w-full',
          className
        )}
      >
        {loading && (
          <span
            className={cn(
              'animate-spin rounded-full border-2 border-current opacity-60',
              SPINNER_SIZES[size]
            )}
            aria-hidden="true"
          />
        )}
        {!loading && iconLeft && (
          <span
            className={cn(
              'inline-flex items-center justify-center shrink-0 [&>svg]:w-full [&>svg]:h-full',
              ICON_WRAPPER_SIZES[size]
            )}
            aria-hidden="true"
          >
            {iconLeft}
          </span>
        )}
        <span>{children}</span>
        {!loading && iconRight && (
          <span
            className={cn(
              'inline-flex items-center justify-center shrink-0 [&>svg]:w-full [&>svg]:h-full',
              ICON_WRAPPER_SIZES[size]
            )}
            aria-hidden="true"
          >
            {iconRight}
          </span>
        )}
      </button>
    );
  }
);
