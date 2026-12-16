import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuthStore } from '@/stores/authStore';
import { createCustomOrder, fetchCustomOrders } from './api';
import type { CreateCustomOrderInput } from './types';

export const customOrderKeys = {
  all: ['custom-orders'] as const,
};

export function useCustomOrdersQuery() {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.userId);

  return useQuery({
    queryKey: [...customOrderKeys.all, userId],
    queryFn: ({ signal }) => fetchCustomOrders({ page: 1, limit: 20 }, signal),
    enabled: status === 'authenticated' && Boolean(userId),
  });
}

export function useCreateCustomOrderMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);

  return useMutation({
    mutationFn: (input: CreateCustomOrderInput) => createCustomOrder(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: [...customOrderKeys.all, userId],
      });
    },
  });
}
