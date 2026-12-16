import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { useAuthStore } from '@/stores/authStore';
import { fetchOrderById, fetchOrders } from './api';

export const ordersKeys = {
  all: ['orders'] as const,
  list: (userId: string | null) => [...ordersKeys.all, 'list', userId] as const,
  detail: (userId: string | null, id: string) =>
    [...ordersKeys.all, 'detail', userId, id] as const,
};

export function useInfiniteOrdersQuery(limit = 15) {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.userId);

  return useInfiniteQuery({
    queryKey: ordersKeys.list(userId),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      fetchOrders({ page: pageParam, limit }, signal),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNextPage ? lastPage.pagination.page + 1 : undefined,
    enabled: status === 'authenticated' && Boolean(userId),
  });
}

export function useOrderDetailQuery(id: string | undefined) {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.userId);

  return useQuery({
    queryKey: ordersKeys.detail(userId, id ?? ''),
    queryFn: ({ signal }) => fetchOrderById(id!, signal),
    enabled: status === 'authenticated' && Boolean(userId) && Boolean(id),
  });
}
