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

/** تعديل حصة: writes the edited lesson back into its own slot. */
export async function updateLesson(
  id: string,
  input: CreateLessonInput
): Promise<ScheduleLesson> {
  const res = await apiClient<ApiEnvelope<ScheduleLesson>>(`/schedule/lessons/${id}`, {
    method: 'PUT',
    body: input,
  });
  return res.data;
}

/** حذف حصة: clears the slot. */
export async function deleteLesson(id: string): Promise<void> {
  await apiClient<ApiEnvelope<{ ok: true }>>(`/schedule/lessons/${id}`, { method: 'DELETE' });
}
