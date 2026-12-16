import { apiClient } from '@/services/api';
import type { CartMutationItemInput, ServerCart } from './types';

export async function fetchServerCart(signal?: AbortSignal): Promise<ServerCart> {
  const data = await apiClient.get<{ cart: ServerCart }>('/api/v1/cart', {
    requiresAuth: true,
    signal,
  });
  return data.cart;
}

export async function addToServerCart(input: CartMutationItemInput): Promise<ServerCart> {
  const data = await apiClient.post<{ cart: ServerCart }>('/api/v1/cart', input, {
    requiresAuth: true,
  });
  return data.cart;
}

export async function updateServerCartItem(
  input: CartMutationItemInput
): Promise<ServerCart> {
  const data = await apiClient.patch<{ cart: ServerCart }>('/api/v1/cart', input, {
    requiresAuth: true,
  });
  return data.cart;
}

export async function syncServerCart(
  items: CartMutationItemInput[]
): Promise<ServerCart> {
  const data = await apiClient.put<{ cart: ServerCart }>(
    '/api/v1/cart',
    { items },
    { requiresAuth: true }
  );
  return data.cart;
}

export async function removeServerCartItem(productId: string): Promise<ServerCart> {
  const data = await apiClient.delete<{ cart: ServerCart }>('/api/v1/cart', {
    params: { productId },
    requiresAuth: true,
  });
  return data.cart;
}

export async function clearServerCart(): Promise<ServerCart> {
  const data = await apiClient.delete<{ cart: ServerCart }>('/api/v1/cart', {
    requiresAuth: true,
  });
  return data.cart;
}
