import { apiClient } from '@/lib/api/client';

import type { ApiEnvelope } from '@/features/employees/types';
import type { CreateLessonInput, DayLesson, Schedule } from '../types';

/** الجدول الدراسي: the week's periods, lessons and the day's list. */
export async function getSchedule(): Promise<Schedule> {
  const res = await apiClient<ApiEnvelope<Schedule>>('/schedule');
  return res.data;
}

/** اضف حصة: confirms the filter block and returns the refreshed day list. */
export async function createLesson(input: CreateLessonInput): Promise<DayLesson[]> {
  const res = await apiClient<ApiEnvelope<DayLesson[]>>('/schedule/lessons', {
    method: 'POST',
    body: input,
  });
  return res.data;
}
