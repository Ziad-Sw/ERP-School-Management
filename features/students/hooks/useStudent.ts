'use client';

import { useQuery } from '@tanstack/react-query';

import { getStudent } from '../api';
import type { StudentProfile } from '../types';

export function useStudent(id: string) {
  return useQuery<StudentProfile>({
    queryKey: ['students', id],
    queryFn: () => getStudent(id),
    enabled: Boolean(id),
  });
}
