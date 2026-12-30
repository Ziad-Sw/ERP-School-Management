'use client';

import { useRef } from 'react';

import { cn } from '@/lib/utils';

import { OTP_LENGTH } from '../types';

type OtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  hasError?: boolean;
  autoFocus?: boolean;
};

/**
 * Six 34×35 boxes with radius 8 and a 58px pitch (24px gap), centred.
 * On error every box takes the #FF404D border with the #FBE4E6 fill.
 */
export function OtpInput({ value, onChange, hasError = false, autoFocus = true }: OtpInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([]);
  const digits = value.padEnd(OTP_LENGTH, ' ').slice(0, OTP_LENGTH).split('');

  function setDigit(index: number, digit: string) {
    const next = digits.map((d, i) => (i === index ? digit : d)).join('').replace(/ /g, '');
    onChange(next.slice(0, OTP_LENGTH));
  }

  function handleChange(index: number, raw: string) {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      setDigit(index, '');
      return;
    }
    if (cleaned.length > 1) {
      const merged = (value.slice(0, index) + cleaned).slice(0, OTP_LENGTH);
      onChange(merged);
      const focusIndex = Math.min(merged.length, OTP_LENGTH - 1);
      inputs.current[focusIndex]?.focus();
      return;
    }
    setDigit(index, cleaned);
    if (index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus();
  }

  function handleKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Backspace' && !digits[index]?.trim() && index > 0) {
      inputs.current[index - 1]?.focus();
    }
    if (event.key === 'ArrowLeft' && index > 0) inputs.current[index - 1]?.focus();
    if (event.key === 'ArrowRight' && index < OTP_LENGTH - 1) inputs.current[index + 1]?.focus();
  }

  return (
    <div className="flex justify-center gap-6" dir="ltr">
      {Array.from({ length: OTP_LENGTH }).map((_, index) => (
        <input
          key={index}
          ref={(el) => {
            inputs.current[index] = el;
          }}
          value={digits[index]?.trim() ?? ''}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={OTP_LENGTH}
          autoFocus={autoFocus && index === 0}
          aria-label={`digit ${index + 1}`}
          className={cn(
            'h-[1.75rem] w-[1.7rem] rounded-sm border text-center font-plex-sans text-base font-semibold focus:outline-none',
            hasError
              ? 'border-otp-error-border bg-otp-error-fill text-error-500'
              : 'border-stroke bg-input-field-fill text-text-color focus:border-brand-500'
          )}
        />
      ))}
    </div>
  );
}
