import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
  durationMs: number;
  createdAt: number;
}

export interface ShowToastOptions {
  type?: ToastType;
  durationMs?: number;
}

const DEFAULT_DURATION_MS: Record<ToastType, number> = {
  success: 2800,
  info: 3000,
  warning: 3500,
  error: 4000,
};

const MAX_VISIBLE_TOASTS = 3;
const DEDUP_WINDOW_MS = 1200;

let toastCounter = 0;

function nextToastId(): string {
  toastCounter += 1;
  return `toast-${Date.now()}-${toastCounter}`;
}

interface UiState {
  activeModalId: string | null;
  toasts: ToastItem[];
  openModal: (id: string) => void;
  closeModal: () => void;
  showToast: (message: string, options?: ShowToastOptions) => string;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
}

export const useUiStore = create<UiState>((set, get) => ({
  activeModalId: null,
  toasts: [],
  openModal: (id) => set({ activeModalId: id }),
  closeModal: () => set({ activeModalId: null }),
  showToast: (message, options) => {
    const trimmed = message.trim();
    const type: ToastType = options?.type ?? 'info';
    const durationMs = options?.durationMs ?? DEFAULT_DURATION_MS[type];
    const now = Date.now();

    const current = get().toasts;
    const latest = current[current.length - 1];
    if (
      latest &&
      latest.type === type &&
      latest.message === trimmed &&
      now - latest.createdAt < DEDUP_WINDOW_MS
    ) {
      return latest.id;
    }

    const id = nextToastId();
    const nextItem: ToastItem = {
      id,
      type,
      message: trimmed,
      durationMs,
      createdAt: now,
    };

    const nextList = [...current, nextItem].slice(-MAX_VISIBLE_TOASTS);
    set({ toasts: nextList });
    return id;
  },
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
  clearToasts: () => set({ toasts: [] }),
}));

export const toast = {
  success: (message: string, durationMs?: number) =>
    useUiStore.getState().showToast(message, { type: 'success', durationMs }),
  error: (message: string, durationMs?: number) =>
    useUiStore.getState().showToast(message, { type: 'error', durationMs }),
  warning: (message: string, durationMs?: number) =>
    useUiStore.getState().showToast(message, { type: 'warning', durationMs }),
  info: (message: string, durationMs?: number) =>
    useUiStore.getState().showToast(message, { type: 'info', durationMs }),
};
