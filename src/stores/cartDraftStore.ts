import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const MAX_CART_ITEM_QUANTITY = 20;

export interface DraftCartItem {
  productId: string;
  quantity: number;
}

interface CartDraftState {
  items: DraftCartItem[];
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setDraftItems: (items: DraftCartItem[]) => void;
  addDraftItem: (productId: string, quantity?: number) => void;
  updateDraftQuantity: (productId: string, quantity: number) => void;
  removeDraftItem: (productId: string) => void;
  clearDraft: () => void;
}

function clampQuantity(qty: number): number {
  if (!Number.isFinite(qty)) return 1;
  return Math.min(MAX_CART_ITEM_QUANTITY, Math.max(1, Math.floor(qty)));
}

/**
 * Persisted local cart draft (`{ productId, quantity }[]`) using AsyncStorage.
 * Never stores prices or totals; all monetary values come from the backend.
 */
export const useCartDraftStore = create<CartDraftState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      setDraftItems: (items) => set({ items }),
      addDraftItem: (productId, quantity = 1) => {
        const current = get().items;
        const existing = current.find((item) => item.productId === productId);
        if (existing) {
          const nextQty = clampQuantity(existing.quantity + quantity);
          set({
            items: current.map((item) =>
              item.productId === productId ? { ...item, quantity: nextQty } : item
            ),
          });
        } else {
          set({
            items: [...current, { productId, quantity: clampQuantity(quantity) }],
          });
        }
      },
      updateDraftQuantity: (productId, quantity) => {
        if (quantity < 1) {
          set({ items: get().items.filter((item) => item.productId !== productId) });
          return;
        }
        const clamped = clampQuantity(quantity);
        set({
          items: get().items.map((item) =>
            item.productId === productId ? { ...item, quantity: clamped } : item
          ),
        });
      },
      removeDraftItem: (productId) =>
        set({ items: get().items.filter((item) => item.productId !== productId) }),
      clearDraft: () => set({ items: [] }),
    }),
    {
      name: 'kajal-bakery-cart-draft-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
