'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { getDashboardStats, getMeetingRequests, updateMeetingRequest } from '../api';
import type { MeetingRequest } from '../types';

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
