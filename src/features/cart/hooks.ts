import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useAuthStore } from '@/stores/authStore';
import { useCartDraftStore } from '@/stores/cartDraftStore';
import { toast } from '@/stores/uiStore';
import { getFeedbackErrorMessage } from '@/utils/feedbackError';
import {
  addToServerCart,
  clearServerCart,
  fetchServerCart,
  removeServerCartItem,
  syncServerCart,
  updateServerCartItem,
} from './api';
import type { CartMutationItemInput, ServerCart } from './types';

export const cartKeys = {
  all: ['cart'] as const,
};

export function useServerCartQuery() {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.userId);

  return useQuery({
    queryKey: [...cartKeys.all, userId],
    queryFn: ({ signal }) => fetchServerCart(signal),
    enabled: status === 'authenticated' && Boolean(userId),
  });
}

/**
 * Syncs any persisted guest cart draft items to `/api/v1/cart` once the user signs in,
 * then clears the guest draft.
 */
export function useSyncDraftCartOnAuth() {
  const status = useAuthStore((s) => s.status);
  const userId = useAuthStore((s) => s.userId);
  const draftItems = useCartDraftStore((s) => s.items);
  const clearDraft = useCartDraftStore((s) => s.clearDraft);
  const hasHydrated = useCartDraftStore((s) => s.hasHydrated);
  const queryClient = useQueryClient();
  const syncingRef = useRef(false);

  useEffect(() => {
    if (
      status !== 'authenticated' ||
      !userId ||
      !hasHydrated ||
      draftItems.length === 0 ||
      syncingRef.current
    ) {
      return;
    }

    syncingRef.current = true;
    (async () => {
      try {
        const existing = await fetchServerCart();
        const mergedMap = new Map<string, number>();
        for (const item of existing.items) {
          mergedMap.set(item.productId, item.quantity);
        }
        for (const draft of draftItems) {
          mergedMap.set(
            draft.productId,
            Math.min(20, (mergedMap.get(draft.productId) ?? 0) + draft.quantity)
          );
        }
        const mergedItems = Array.from(mergedMap.entries()).map(
          ([productId, quantity]) => ({ productId, quantity })
        );
        const synced = await syncServerCart(mergedItems);
        queryClient.setQueryData([...cartKeys.all, userId], synced);
        clearDraft();
      } catch {
        // Keep draft intact if sync fails (e.g. offline) so it retries next time
      } finally {
        syncingRef.current = false;
      }
    })();
  }, [status, userId, hasHydrated, draftItems, clearDraft, queryClient]);
}

export function useAddToCartMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);

  return useMutation({
    mutationFn: (input: CartMutationItemInput) => addToServerCart(input),
    onSuccess: (cart: ServerCart) => {
      queryClient.setQueryData([...cartKeys.all, userId], cart);
    },
  });
}

export function useUpdateCartItemMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);

  return useMutation({
    mutationFn: (input: CartMutationItemInput) => updateServerCartItem(input),
    onSuccess: (cart: ServerCart) => {
      queryClient.setQueryData([...cartKeys.all, userId], cart);
    },
  });
}

export function useRemoveCartItemMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);

  return useMutation({
    mutationFn: (productId: string) => removeServerCartItem(productId),
    onSuccess: (cart: ServerCart) => {
      queryClient.setQueryData([...cartKeys.all, userId], cart);
    },
  });
}

export function useClearCartMutation() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.userId);

  return useMutation({
    mutationFn: () => clearServerCart(),
    onSuccess: (cart: ServerCart) => {
      queryClient.setQueryData([...cartKeys.all, userId], cart);
    },
  });
}

export function useQuickAddToCart() {
  const authStatus = useAuthStore((s) => s.status);
  const addToServerCart = useAddToCartMutation();
  const addDraftItem = useCartDraftStore((s) => s.addDraftItem);
  const [addingProductId, setAddingProductId] = useState<string | null>(null);
  const addingRef = useRef(false);

  const quickAdd = useCallback(
    async (product: { id: string; name: string; isAvailable: boolean; stock: number }) => {
      if (!product.isAvailable || product.stock <= 0 || addingRef.current) {
        return;
      }

      if (authStatus === 'authenticated') {
        addingRef.current = true;
        setAddingProductId(product.id);
        try {
          await addToServerCart.mutateAsync({ productId: product.id, quantity: 1 });
          toast.success(`${product.name} added to cart.`);
        } catch (err) {
          toast.error(getFeedbackErrorMessage(err, 'Failed to add item to cart.'));
        } finally {
          addingRef.current = false;
          setAddingProductId(null);
        }
        return;
      }

      addDraftItem(product.id, 1);
      toast.success(`${product.name} added to cart.`);
    },
    [authStatus, addDraftItem, addToServerCart]
  );

  return { quickAdd, addingProductId };
}
