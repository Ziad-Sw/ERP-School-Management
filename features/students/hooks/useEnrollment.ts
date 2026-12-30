'use client';

import { useQuery } from '@tanstack/react-query';

import { getEnrollment } from '../api';
import type { Enrollment } from '../types';

export function useEnrollment(studentId: string) {
  return useQuery<Enrollment>({
    queryKey: ['students', studentId, 'enrollment'],
    queryFn: () => getEnrollment(studentId),
    enabled: Boolean(studentId),
  });
}
