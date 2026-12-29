import { apiClient } from '@/lib/api/client';

import type { ApiEnvelope, DashboardStats, MeetingRequest } from '../types';

export async function getDashboardStats(): Promise<DashboardStats> {
  const res = await apiClient<ApiEnvelope<DashboardStats>>('/dashboard/stats');
  return res.data;
}

export async function getMeetingRequests(): Promise<MeetingRequest[]> {
  const res = await apiClient<ApiEnvelope<MeetingRequest[]>>('/dashboard/meeting-requests');
  return res.data;
}

export async function updateMeetingRequest(
  id: string,
  status: MeetingRequest['status']
): Promise<MeetingRequest> {
  const res = await apiClient<ApiEnvelope<MeetingRequest>>(
    `/dashboard/meeting-requests/${id}`,
    { method: 'PATCH', body: { status } }
  );
  return res.data;
}
