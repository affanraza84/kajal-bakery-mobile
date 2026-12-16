import { useAuth } from '@clerk/expo';
import { useEffect, useRef } from 'react';

import { useSyncDraftCartOnAuth } from '@/features/cart';
import { queryClient } from '@/services/api';
import { registerTokenGetter, registerUnauthorizedHandler } from '@/services/auth/tokenProvider';
import { useAuthStore } from '@/stores/authStore';

/**
 * Bridges Clerk's native session state into `tokenProvider` and `useAuthStore`.
 * Also clears cached server state on sign-out or session expiration.
 */
export function ClerkSessionSync() {
  const { isLoaded, isSignedIn, userId, getToken, signOut } = useAuth();
  const setLoading = useAuthStore((s) => s.setLoading);
  const setSession = useAuthStore((s) => s.setSession);
  const prevUserIdRef = useRef<string | null>(null);

  useSyncDraftCartOnAuth();

  useEffect(() => {
    if (!isLoaded) {
      setLoading();
      return;
    }

    const nextUserId = isSignedIn && userId ? userId : null;
    if (prevUserIdRef.current && prevUserIdRef.current !== nextUserId) {
      queryClient.clear();
    }
    prevUserIdRef.current = nextUserId;
    setSession(nextUserId);
  }, [isLoaded, isSignedIn, userId, setLoading, setSession]);

  useEffect(() => {
    registerTokenGetter((options) => getToken({ skipCache: options?.skipCache }));
    registerUnauthorizedHandler(async () => {
      if (isSignedIn) {
        await signOut();
      }
      queryClient.clear();
      setSession(null);
    });

    return () => {
      registerTokenGetter(null);
      registerUnauthorizedHandler(null);
    };
  }, [getToken, isSignedIn, setSession, signOut]);

  return null;
}
