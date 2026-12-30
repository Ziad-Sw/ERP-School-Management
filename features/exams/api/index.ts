import { apiClient } from '@/lib/api/client';

import type { ApiEnvelope } from '@/features/employees/types';
import type { CreateExamInput, ExamEntry, ExamsBoard } from '../types';

/** الامتحانات و المراجعات: the week's exams and the day's list. */
export async function getExams(): Promise<ExamsBoard> {
  const res = await apiClient<ApiEnvelope<ExamsBoard>>('/exams');
  return res.data;
}

/** اضف امتحان / اضف مراجعة: writes the exam into its slot and returns it. */
export async function createExam(input: CreateExamInput): Promise<ExamEntry> {
  const res = await apiClient<ApiEnvelope<ExamEntry>>('/exams', {
    method: 'POST',
    body: input,
  });
  return res.data;
}

/** تعديل امتحان: writes the edited exam back into its slot. */
export async function updateExam(id: string, input: CreateExamInput): Promise<ExamEntry> {
  const res = await apiClient<ApiEnvelope<ExamEntry>>(`/exams/${id}`, {
    method: 'PUT',
    body: input,
  });
  return res.data;
}

/** حذف امتحان: clears the slot. */
export async function deleteExam(id: string): Promise<void> {
  await apiClient<ApiEnvelope<{ ok: true }>>(`/exams/${id}`, { method: 'DELETE' });
}
