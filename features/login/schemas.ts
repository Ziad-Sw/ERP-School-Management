import { z } from 'zod';

import { OTP_LENGTH } from './types';

export interface ValidationMessages {
  phoneRequired: string;
  phoneInvalid: string;
  passwordRequired: string;
  passwordMin: string;
  confirmRequired: string;
  passwordsMismatch: string;
  codeRequired: string;
}

const PHONE_PATTERN = /^01[0125]\d{8}$/;

export function createPhoneField(m: ValidationMessages) {
  return z
    .string()
    .min(1, m.phoneRequired)
    .regex(PHONE_PATTERN, m.phoneInvalid);
}

export function createLoginSchema(m: ValidationMessages) {
  return z.object({
    phone: createPhoneField(m),
    password: z.string().min(1, m.passwordRequired).min(8, m.passwordMin),
  });
}

export function createSignupSchema(m: ValidationMessages) {
  return z
    .object({
      phone: createPhoneField(m),
      password: z.string().min(1, m.passwordRequired).min(8, m.passwordMin),
      confirmPassword: z.string().min(1, m.confirmRequired),
    })
    .refine((values) => values.password === values.confirmPassword, {
      message: m.passwordsMismatch,
      path: ['confirmPassword'],
    });
}

export function createForgotSchema(m: ValidationMessages) {
  return z.object({ phone: createPhoneField(m) });
}

export function createOtpSchema(m: ValidationMessages) {
  return z.object({
    code: z
      .string()
      .length(OTP_LENGTH, m.codeRequired)
      .regex(/^\d+$/, m.codeRequired),
  });
}

export function createResetSchema(m: ValidationMessages) {
  return z
    .object({
      newPassword: z.string().min(1, m.passwordRequired).min(8, m.passwordMin),
      confirmPassword: z.string().min(1, m.confirmRequired),
    })
    .refine((values) => values.newPassword === values.confirmPassword, {
      message: m.passwordsMismatch,
      path: ['confirmPassword'],
    });
}

export type LoginValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type SignupValues = z.infer<ReturnType<typeof createSignupSchema>>;
export type ForgotValues = z.infer<ReturnType<typeof createForgotSchema>>;
export type OtpValues = z.infer<ReturnType<typeof createOtpSchema>>;
export type ResetValues = z.infer<ReturnType<typeof createResetSchema>>;
