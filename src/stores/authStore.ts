import { create } from 'zustand';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthState {
  status: AuthStatus;
  userId: string | null;
  setSession: (userId: string | null) => void;
  setLoading: () => void;
}

/**
 * Mirrors the active authentication status for navigation guards and UI.
 * Actual tokens live in Clerk / SecureStore via tokenProvider, never in Zustand.
 */
export const useAuthStore = create<AuthState>((set) => ({
  status: 'unauthenticated',
  userId: null,
  setSession: (userId) =>
    set({
      userId,
      status: userId ? 'authenticated' : 'unauthenticated',
    }),
  setLoading: () => set({ status: 'loading' }),
}));
