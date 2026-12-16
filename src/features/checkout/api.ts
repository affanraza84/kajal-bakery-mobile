import type { CartMutationItemInput } from '@/features/cart';
import { apiClient } from '@/services/api';
import type { CreatedOrder, CreateOrderInput, OrderQuote } from './types';

export async function fetchOrderQuote(
  input: { items: CartMutationItemInput[]; addressId?: string },
  signal?: AbortSignal
): Promise<OrderQuote> {
  const data = await apiClient.post<{ quote: OrderQuote }>(
    '/api/v1/orders/quote',
    input,
    { requiresAuth: true, signal }
  );
  return data.quote;
}

export async function createCheckoutOrder(
  input: CreateOrderInput
): Promise<{ order: CreatedOrder; reused: boolean }> {
  return apiClient.post<{ order: CreatedOrder; reused: boolean }>(
    '/api/v1/orders',
    input,
    {
      requiresAuth: true,
      headers: {
        'Idempotency-Key': input.idempotencyKey,
      },
    }
  );
}
