'use client';

import { useMutation } from '@tanstack/react-query';

import { sendEmployeeNotice } from '../api';

export function useSendEmployeeNotice(employeeId: string) {
  return useMutation<{ ok: true }, unknown, { message: string }>({
    mutationFn: ({ message }) => sendEmployeeNotice(employeeId, message),
  });
}
