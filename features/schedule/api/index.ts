import { apiClient } from '@/lib/api/client';

import type { ApiEnvelope } from '@/features/employees/types';
import type { CreateLessonInput, Schedule, ScheduleLesson } from '../types';

/** الجدول الدراسي: the week's periods, lessons and the day's list. */
export async function getSchedule(): Promise<Schedule> {
  const res = await apiClient<ApiEnvelope<Schedule>>('/schedule');
  return res.data;
}

/** اضف حصة: writes the lesson into the picked slot and returns it. */
export async function createLesson(input: CreateLessonInput): Promise<ScheduleLesson> {
  const res = await apiClient<ApiEnvelope<ScheduleLesson>>('/schedule/lessons', {
    method: 'POST',
    body: input,
  });
  return res.data;
}
