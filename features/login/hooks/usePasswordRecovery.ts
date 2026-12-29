'use client';

import { useMutation } from '@tanstack/react-query';

import { forgotPasswordRequest, resetPasswordRequest, verifyCodeRequest } from '../api';

export function useForgotPassword() {
  return useMutation({ mutationFn: forgotPasswordRequest });
}

export function useVerifyCode() {
  return useMutation({ mutationFn: verifyCodeRequest });
}

export function useResetPassword() {
  return useMutation({ mutationFn: resetPasswordRequest });
}
