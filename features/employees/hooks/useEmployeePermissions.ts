'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getEmployeePermissions, updateEmployeePermissions } from '../api';
import type { EmployeePermissions } from '../types';

export function useEmployeePermissions(employeeId: string) {
  return useQuery<EmployeePermissions>({
    queryKey: ['employee', employeeId, 'permissions'],
    queryFn: () => getEmployeePermissions(employeeId),
  });
}

export function useUpdateEmployeePermissions(employeeId: string) {
  const queryClient = useQueryClient();

  return useMutation<EmployeePermissions, unknown, EmployeePermissions['grants']>({
    mutationFn: (grants) => updateEmployeePermissions(employeeId, grants),
    onSuccess: (data) => {
      queryClient.setQueryData(['employee', employeeId, 'permissions'], data);
    },
  });
}
