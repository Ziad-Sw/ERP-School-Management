'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateEnrollment } from '../api';
import type { Enrollment, UpdateEnrollmentInput } from '../types';

/** Saves one card of the enrollment edit page and keeps the cached record in sync. */
export function useUpdateEnrollment(studentId: string) {
  const queryClient = useQueryClient();

  return useMutation<Enrollment, unknown, UpdateEnrollmentInput>({
    mutationFn: (input) => updateEnrollment(studentId, input),
    onSuccess: (enrollment) => {
      queryClient.setQueryData(['students', studentId, 'enrollment'], enrollment);
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}
