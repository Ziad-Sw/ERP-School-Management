'use client';

import { useMutation } from '@tanstack/react-query';

import { sendStudentNotice } from '../api';

/** Sends the notice dialog's message (frame إرسال إشعار, node 3-20958). */
export function useSendStudentNotice(studentId: string) {
  return useMutation<{ ok: true }, unknown, { message: string }>({
    mutationFn: ({ message }) => sendStudentNotice(studentId, message),
  });
}
