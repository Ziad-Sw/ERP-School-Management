'use client';

import { useMutation } from '@tanstack/react-query';

import { sendTeacherNotice } from '../api';

export function useSendTeacherNotice(teacherId: string) {
  return useMutation<{ ok: true }, unknown, { message: string }>({
    mutationFn: ({ message }) => sendTeacherNotice(teacherId, message),
  });
}
