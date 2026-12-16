import { apiClient } from '@/services/api';
import type { CustomerProfile, UpdateProfileInput } from './types';

export async function fetchCustomerProfile(signal?: AbortSignal): Promise<CustomerProfile> {
  const data = await apiClient.get<{ profile: CustomerProfile }>('/api/v1/profile', {
    requiresAuth: true,
    signal,
  });
  return data.profile;
}

export async function updateCustomerProfile(
  input: UpdateProfileInput
): Promise<CustomerProfile> {
  const data = await apiClient.patch<{ profile: CustomerProfile }>(
    '/api/v1/profile',
    input,
    { requiresAuth: true }
  );
  return data.profile;
}
