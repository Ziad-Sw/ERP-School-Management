'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createTeacher, getTeachers } from '../api';
import type { PaginatedTeachers, TeacherFormValues, TeacherProfile, TeachersQuery } from '../types';

export function useTeachers(query: TeachersQuery = {}) {
  return useQuery<PaginatedTeachers>({
    queryKey: ['teachers', query],
    queryFn: () => getTeachers(query),
  });
}

export function useCreateTeacher() {
  const queryClient = useQueryClient();

  return useMutation<TeacherProfile, unknown, TeacherFormValues>({
    mutationFn: createTeacher,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teachers'] });
    },
  });
}
