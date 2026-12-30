'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getProfile, updateProfile } from '../api';
import type { AdminProfile, UpdateProfileInput } from '../types';

export function useProfile() {
  return useQuery<AdminProfile>({
    queryKey: ['profile'],
    queryFn: getProfile,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation<AdminProfile, unknown, UpdateProfileInput>({
    mutationFn: updateProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData(['profile'], profile);
    },
  });
}
