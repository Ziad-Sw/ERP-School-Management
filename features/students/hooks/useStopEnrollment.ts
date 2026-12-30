'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { stopEnrollment } from '../api';
import type { Enrollment } from '../types';

/** Suspends the enrollment (frame اجراء القيد, node 3-21479). */
export function useStopEnrollment(studentId: string) {
  const queryClient = useQueryClient();

  return useMutation<Enrollment, unknown, void>({
    mutationFn: () => stopEnrollment(studentId),
    onSuccess: (enrollment) => {
      queryClient.setQueryData(['students', studentId, 'enrollment'], enrollment);
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}
