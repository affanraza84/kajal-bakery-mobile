import { create } from 'zustand';

interface UiState {
  activeModalId: string | null;
  toastMessage: string | null;
  openModal: (id: string) => void;
  closeModal: () => void;
  showToast: (message: string) => void;
  clearToast: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  activeModalId: null,
  toastMessage: null,
  openModal: (id) => set({ activeModalId: id }),
  closeModal: () => set({ activeModalId: null }),
  showToast: (message) => set({ toastMessage: message }),
  clearToast: () => set({ toastMessage: null }),
}));
