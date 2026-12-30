'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateStudent } from '../api';
import type { StudentProfile, UpdateStudentInput } from '../types';

/** Saves one card of the edit page and keeps the cached profile in sync. */
export function useUpdateStudent(id: string) {
  const queryClient = useQueryClient();

  return useMutation<StudentProfile, unknown, UpdateStudentInput>({
    mutationFn: (input) => updateStudent(id, input),
    onSuccess: (profile) => {
      queryClient.setQueryData(['students', id], profile);
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}
