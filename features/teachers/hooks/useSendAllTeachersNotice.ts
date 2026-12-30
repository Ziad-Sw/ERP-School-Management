'use client';

import { useMutation } from '@tanstack/react-query';

import { sendAllTeachersNotice } from '../api';

export function useSendAllTeachersNotice() {
  return useMutation<{ ok: true }, unknown, { message: string }>({
    mutationFn: ({ message }) => sendAllTeachersNotice(message),
  });
}
