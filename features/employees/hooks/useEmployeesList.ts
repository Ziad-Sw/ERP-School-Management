'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createEmployee, getEmployeeList } from '../api';
import type { PaginatedEmployees, EmployeeFormValues, EmployeeProfile, EmployeesQuery } from '../types';

export function useEmployeesList(query: EmployeesQuery = {}) {
  return useQuery<PaginatedEmployees>({
    queryKey: ['employee', query],
    queryFn: () => getEmployeeList(query),
  });
}

export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation<EmployeeProfile, unknown, EmployeeFormValues>({
    mutationFn: createEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee'] });
    },
  });
}
