'use client';

import { useMutation } from '@tanstack/react-query';

import { useAuthStore } from '@/store/authStore';

import { schoolOnboardingRequest } from '../api';

export function useSchoolOnboarding() {
  const setOnboarded = useAuthStore((state) => state.setOnboarded);

  return useMutation({
    mutationFn: schoolOnboardingRequest,
    onSuccess: () => setOnboarded(),
  });
}
