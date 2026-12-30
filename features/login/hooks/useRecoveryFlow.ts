'use client';

import { useCallback } from 'react';

import { useDraftStore } from '@/store/draftStore';

import type { VerifyCodeResponse } from '../types';

const DRAFT_KEY = 'login-recovery';

export interface RecoveryDraft {
  phone: string;
  resetToken: string | null;
}

/**
 * Carries the phone number (and reset token) across the recovery screens
 * through the persisted draft store, so a refresh does not lose the flow.
 */
export function useRecoveryFlow() {
  const setDraft = useDraftStore((state) => state.setDraft);
  const getDraft = useDraftStore((state) => state.getDraft);
  const clearDraft = useDraftStore((state) => state.clearDraft);

  const draft = getDraft(DRAFT_KEY) as RecoveryDraft | undefined;

  const startFlow = useCallback(
    (phone: string) => setDraft(DRAFT_KEY, { phone, resetToken: null }),
    [setDraft]
  );

  const saveVerification = useCallback(
    (result: VerifyCodeResponse) => {
      const current = getDraft(DRAFT_KEY) as RecoveryDraft | undefined;
      setDraft(DRAFT_KEY, { phone: current?.phone ?? '', resetToken: result.resetToken });
    },
    [getDraft, setDraft]
  );

  const endFlow = useCallback(() => clearDraft(DRAFT_KEY), [clearDraft]);

  return { draft, startFlow, saveVerification, endFlow };
}
