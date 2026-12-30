'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { createLesson, getSchedule } from '../api';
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
