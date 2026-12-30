'use client';

import { useMutation } from '@tanstack/react-query';

import { sendAllEmployeeNotice } from '../api';

export function useSendAllEmployeesNotice() {
  return useMutation<{ ok: true }, unknown, { message: string }>({
    mutationFn: ({ message }) => sendAllEmployeeNotice(message),
  });
}
