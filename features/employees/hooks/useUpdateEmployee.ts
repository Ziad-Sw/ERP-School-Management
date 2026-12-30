'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateEmployee } from '../api';
import type { EmployeeProfile, UpdateEmployeeInput } from '../types';

/** Saves one card of the edit page and keeps the cached profile in sync. */
export function useUpdateEmployee(id: string) {
  const queryClient = useQueryClient();

  return useMutation<EmployeeProfile, unknown, UpdateEmployeeInput>({
    mutationFn: (input) => updateEmployee(id, input),
    onSuccess: (profile) => {
      queryClient.setQueryData(['employee', id], profile);
      queryClient.invalidateQueries({ queryKey: ['employee'] });
    },
  });
}
