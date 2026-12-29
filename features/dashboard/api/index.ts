import { apiClient } from '@/lib/api/client';

import type {
  ApiEnvelope,
  DashboardStats,
  MeetingRequest,
  NotificationItem,
  SendNotificationPayload,
} from '../types';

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

export async function getNotifications(): Promise<NotificationItem[]> {
  const res = await apiClient<ApiEnvelope<NotificationItem[]>>('/dashboard/notifications');
  return res.data;
}

export async function markNotificationRead(id: string): Promise<NotificationItem> {
  const res = await apiClient<ApiEnvelope<NotificationItem>>(`/dashboard/notifications/${id}`, {
    method: 'PATCH',
    body: { isRead: true },
  });
  return res.data;
}

export async function importStudentsFile(file: File): Promise<{ imported: number }> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await apiClient<ApiEnvelope<{ imported: number }>>('/students/import', {
    method: 'POST',
    body: formData,
  });
  return res.data;
}

export async function sendNotification(payload: SendNotificationPayload): Promise<{ ok: true }> {
  const res = await apiClient<ApiEnvelope<{ ok: true }>>('/dashboard/notifications', {
    method: 'POST',
    body: payload,
  });
  return res.data;
}
