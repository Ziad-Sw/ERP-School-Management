'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateTeacher } from '../api';
import type { TeacherProfile, UpdateTeacherInput } from '../types';

/** Saves one card of the edit page and keeps the cached profile in sync. */
export function useUpdateTeacher(id: string) {
  const queryClient = useQueryClient();

  return useMutation<TeacherProfile, unknown, UpdateTeacherInput>({
    mutationFn: (input) => updateTeacher(id, input),
    onSuccess: (profile) => {
      queryClient.setQueryData(['teachers', id], profile);
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
    },
  });
}
