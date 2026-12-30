'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createLesson, deleteLesson, getSchedule, updateLesson } from '../api';
import type { CreateLessonInput, Schedule, ScheduleLesson } from '../types';

export function useSchedule() {
  return useQuery<Schedule>({
    queryKey: ['schedule'],
    queryFn: getSchedule,
  });
}

export function useCreateLesson() {
  const queryClient = useQueryClient();

  return useMutation<ScheduleLesson, unknown, CreateLessonInput>({
    mutationFn: createLesson,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });
}

export function useUpdateLesson() {
  const queryClient = useQueryClient();

  return useMutation<ScheduleLesson, unknown, { id: string; input: CreateLessonInput }>({
    mutationFn: ({ id, input }) => updateLesson(id, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });
}

export function useDeleteLesson() {
  const queryClient = useQueryClient();

  return useMutation<void, unknown, string>({
    mutationFn: deleteLesson,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['schedule'] });
    },
  });
}
