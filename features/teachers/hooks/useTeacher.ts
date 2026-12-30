'use client';

import { useQuery } from '@tanstack/react-query';

import { getTeacher } from '../api';
import type { TeacherProfile } from '../types';

export function useTeacher(id: string) {
  return useQuery<TeacherProfile>({
    queryKey: ['teachers', id],
    queryFn: () => getTeacher(id),
    enabled: Boolean(id),
  });
}
