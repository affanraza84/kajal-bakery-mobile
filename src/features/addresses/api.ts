import { apiClient } from '@/services/api';
import type { Address, AddressFormInput } from './types';

export async function fetchAddresses(signal?: AbortSignal): Promise<Address[]> {
  const data = await apiClient.get<{ addresses: Address[] }>('/api/v1/addresses', {
    requiresAuth: true,
    signal,
  });
  return data.addresses;
}

export async function createAddress(input: AddressFormInput): Promise<Address> {
  const data = await apiClient.post<{ address: Address }>('/api/v1/addresses', input, {
    requiresAuth: true,
  });
  return data.address;
}

export async function updateAddress(
  id: string,
  updates: Partial<AddressFormInput>
): Promise<Address> {
  const data = await apiClient.patch<{ address: Address }>(
    `/api/v1/addresses/${encodeURIComponent(id)}`,
    updates,
    { requiresAuth: true }
  );
  return data.address;
}

export async function deleteAddress(id: string): Promise<{ deleted: boolean; id: string }> {
  return apiClient.delete<{ deleted: boolean; id: string }>(
    `/api/v1/addresses/${encodeURIComponent(id)}`,
    { requiresAuth: true }
  );
}
