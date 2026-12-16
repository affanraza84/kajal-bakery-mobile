import { apiClient } from '@/services/api';
import type {
  CreateCustomOrderInput,
  CustomOrder,
  PaginatedCustomOrdersResponse,
} from './types';

export async function fetchCustomOrders(
  params: { page?: number; limit?: number } = {},
  signal?: AbortSignal
): Promise<PaginatedCustomOrdersResponse> {
  return apiClient.get<PaginatedCustomOrdersResponse>('/api/v1/custom-orders', {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    },
    requiresAuth: true,
    signal,
  });
}

export async function createCustomOrder(
  input: CreateCustomOrderInput
): Promise<CustomOrder> {
  const data = await apiClient.post<{ customOrder: CustomOrder }>(
    '/api/v1/custom-orders',
    input,
    { requiresAuth: true }
  );
  return data.customOrder;
}
