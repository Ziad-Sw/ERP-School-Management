'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createExam, getExams } from '../api';
import type { CreateExamInput, DayExam, ExamsBoard } from '../types';

export function useExams() {
  return useQuery<ExamsBoard>({
    queryKey: ['exams'],
    queryFn: getExams,
  });
}

export function useCreateExam() {
  const queryClient = useQueryClient();

  return useMutation<DayExam[], unknown, CreateExamInput>({
    mutationFn: createExam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
  });
}
