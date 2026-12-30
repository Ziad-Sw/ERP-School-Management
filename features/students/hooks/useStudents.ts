'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createStudent, getStudents } from '../api';
import type {
  PaginatedStudents,
  Student,
  StudentFormValues,
  StudentsQuery,
} from '../types';

export function useCreateStudent() {
  const queryClient = useQueryClient();

  return useMutation<Student, unknown, StudentFormValues>({
    mutationFn: createStudent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useStudents(query: StudentsQuery = {}) {
  return useQuery<PaginatedStudents>({
    queryKey: ['students', query],
    queryFn: () => getStudents(query),
  });
}
