import { create } from 'zustand';

export interface DraftCartItem {
  productId: string;
  quantity: number;
}

interface CartDraftState {
  items: DraftCartItem[];
  setDraftItems: (items: DraftCartItem[]) => void;
  clearDraft: () => void;
}

/**
 * Local guest cart draft (quantities & productIds only).
 * Authenticated cart data and all prices/totals come from TanStack Query (`/api/v1/cart`).
 */
export const useCartDraftStore = create<CartDraftState>((set) => ({
  items: [],
  setDraftItems: (items) => set({ items }),
  clearDraft: () => set({ items: [] }),
}));
