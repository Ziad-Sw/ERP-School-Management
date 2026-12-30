import { apiClient } from '@/lib/api/client';

import type { ApiEnvelope } from '@/features/employees/types';
import type { AdminProfile, UpdateProfileInput } from '../types';

/** الإعدادات: the signed-in administrator's profile. */
export async function getProfile(): Promise<AdminProfile> {
  const res = await apiClient<ApiEnvelope<AdminProfile>>('/profile');
  return res.data;
}

/** حفظ التعديلات: stores the profile fields and returns the saved profile. */
export async function updateProfile(input: UpdateProfileInput): Promise<AdminProfile> {
  const res = await apiClient<ApiEnvelope<AdminProfile>>('/profile', {
    method: 'PUT',
    body: input,
  });
  return res.data;
}
