import { apiClient } from '@/services/api';
import type { Order, PaginatedOrdersResponse } from './types';

export async function fetchOrders(
  params: { page?: number; limit?: number } = {},
  signal?: AbortSignal
): Promise<PaginatedOrdersResponse> {
  return apiClient.get<PaginatedOrdersResponse>('/api/v1/orders', {
    params: {
      page: params.page ?? 1,
      limit: params.limit ?? 15,
    },
    requiresAuth: true,
    signal,
  });
}

export async function fetchOrderById(id: string, signal?: AbortSignal): Promise<Order> {
  const data = await apiClient.get<{ order: Order }>(
    `/api/v1/orders/${encodeURIComponent(id)}`,
    {
      requiresAuth: true,
      signal,
    }
  );
  return data.order;
}
