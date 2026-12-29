'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  getDashboardStats,
  importStudentsFile,
  getMeetingRequests,
  getNotifications,
  markNotificationRead,
  sendNotification,
  updateMeetingRequest,
} from '../api';
import type { MeetingRequest, SendNotificationPayload } from '../types';

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: getDashboardStats,
  });
}

export function useMeetingRequests() {
  return useQuery({
    queryKey: ['dashboard', 'meeting-requests'],
    queryFn: getMeetingRequests,
  });
}

export function useUpdateMeetingRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: MeetingRequest['status'] }) =>
      updateMeetingRequest(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'meeting-requests'] });
    },
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: ['dashboard', 'notifications'],
    queryFn: getNotifications,
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dashboard', 'notifications'] });
    },
  });
}

export function useSendNotification() {
  return useMutation({
    mutationFn: (payload: SendNotificationPayload) => sendNotification(payload),
  });
}

export function useImportStudents() {
  return useMutation({
    mutationFn: (file: File) => importStudentsFile(file),
  });
}
