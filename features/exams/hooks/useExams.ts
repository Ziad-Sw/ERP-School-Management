'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createExam, deleteExam, getExams, updateExam } from '../api';
import type { CreateExamInput, ExamEntry, ExamsBoard } from '../types';

export function useExams() {
  return useQuery<ExamsBoard>({
    queryKey: ['exams'],
    queryFn: getExams,
  });
}

export function useCreateExam() {
  const queryClient = useQueryClient();

  return useMutation<ExamEntry, unknown, CreateExamInput>({
    mutationFn: createExam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
  });
}

export function useUpdateExam() {
  const queryClient = useQueryClient();

  return useMutation<ExamEntry, unknown, { id: string; input: CreateExamInput }>({
    mutationFn: ({ id, input }) => updateExam(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
  });
}

export function useDeleteExam() {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: deleteExam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exams'] });
    },
  });
}
