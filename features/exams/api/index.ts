import { apiClient } from '@/lib/api/client';

import type { ApiEnvelope } from '@/features/employees/types';
import type { CreateExamInput, DayExam, ExamsBoard } from '../types';

/** الامتحانات و المراجعات: the week's exams and the day's list. */
export async function getExams(): Promise<ExamsBoard> {
  const res = await apiClient<ApiEnvelope<ExamsBoard>>('/exams');
  return res.data;
}

/** اضف امتحان / اضف مراجعة: confirms the block and returns the refreshed day list. */
export async function createExam(input: CreateExamInput): Promise<DayExam[]> {
  const res = await apiClient<ApiEnvelope<DayExam[]>>('/exams', {
    method: 'POST',
    body: input,
  });
  return res.data;
}
