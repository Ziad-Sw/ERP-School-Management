'use client';

import { useQuery } from '@tanstack/react-query';

import { getEmployeeMember } from '../api';
import type { EmployeeProfile } from '../types';

export function useEmployee(id: string) {
  return useQuery<EmployeeProfile>({
    queryKey: ['employee', id],
    queryFn: () => getEmployeeMember(id),
    enabled: Boolean(id),
  });
}
