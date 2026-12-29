'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createStudent } from '../api';
import type { Student, StudentFormValues } from '../types';

export function useCreateStudent() {
  const queryClient = useQueryClient();

  return useMutation<Student, unknown, StudentFormValues>({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}
