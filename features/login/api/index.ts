import { apiClient, ApiError } from '@/lib/api/client';

import type {
  ApiEnvelope,
  ApiErrorBody,
  AuthSession,
  ForgotPasswordRequest,
  LoginRequest,
  ResetPasswordRequest,
  SchoolOnboardingRequest,
  SignupRequest,
  VerifyCodeRequest,
  VerifyCodeResponse,
} from '../types';

export interface NormalizedApiError {
  code: string;
  message: string;
  fieldErrors: Record<string, string>;
}

/**
 * Turns an unknown thrown value into the module's error shape so components
 * and hooks never inspect ApiError internals themselves.
 */
export function normalizeApiError(error: unknown): NormalizedApiError {
  if (error instanceof ApiError) {
    const body = error.data as ApiErrorBody | undefined;
    if (body && typeof body === 'object' && 'error' in body) {
      return {
        code: body.error.code,
        message: body.error.message,
        fieldErrors: body.error.fieldErrors ?? {},
      };
    }
    return { code: 'HTTP_ERROR', message: error.message, fieldErrors: {} };
  }
  return {
    code: 'UNKNOWN',
    message: error instanceof Error ? error.message : 'Unknown error',
    fieldErrors: {},
  };
}

export async function loginRequest(payload: LoginRequest): Promise<AuthSession> {
  const res = await apiClient<ApiEnvelope<AuthSession>>('/auth/login', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function signupRequest(payload: SignupRequest): Promise<AuthSession> {
  const res = await apiClient<ApiEnvelope<AuthSession>>('/auth/signup', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function forgotPasswordRequest(
  payload: ForgotPasswordRequest
): Promise<{ ok: true }> {
  const res = await apiClient<ApiEnvelope<{ ok: true }>>('/auth/forgot-password', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function verifyCodeRequest(
  payload: VerifyCodeRequest
): Promise<VerifyCodeResponse> {
  const res = await apiClient<ApiEnvelope<VerifyCodeResponse>>('/auth/verify-code', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function resetPasswordRequest(
  payload: ResetPasswordRequest
): Promise<{ ok: true }> {
  const res = await apiClient<ApiEnvelope<{ ok: true }>>('/auth/reset-password', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}

export async function getSessionRequest(): Promise<AuthSession | null> {
  const res = await apiClient<ApiEnvelope<AuthSession | null>>('/auth/session');
  return res.data;
}

export async function logoutRequest(): Promise<{ ok: true }> {
  const res = await apiClient<ApiEnvelope<{ ok: true }>>('/auth/logout', {
    method: 'POST',
  });
  return res.data;
}

export async function schoolOnboardingRequest(
  payload: SchoolOnboardingRequest
): Promise<{ ok: true }> {
  const res = await apiClient<ApiEnvelope<{ ok: true }>>('/auth/school-onboarding', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}
