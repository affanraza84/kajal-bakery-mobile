import { useMutation, useQuery } from '@tanstack/react-query';

import type { CartMutationItemInput } from '@/features/cart';
import { useAuthStore } from '@/stores/authStore';
import { createCheckoutOrder, fetchOrderQuote } from './api';
import type { CreateOrderInput } from './types';

export const checkoutKeys = {
  quote: (items: CartMutationItemInput[], addressId?: string) =>
    ['checkout', 'quote', items, addressId ?? null] as const,
};

export function useOrderQuoteQuery(
  items: CartMutationItemInput[],
  addressId?: string
) {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.userId);

  return useQuery({
    queryKey: [...checkoutKeys.quote(items, addressId), userId],
    queryFn: ({ signal }) => fetchOrderQuote({ items, addressId }, signal),
    enabled: status === 'authenticated' && Boolean(userId) && items.length > 0,
  });
}

export function useCreateOrderMutation() {
  return useMutation({
    mutationFn: (input: CreateOrderInput) => createCheckoutOrder(input),
  });
}
