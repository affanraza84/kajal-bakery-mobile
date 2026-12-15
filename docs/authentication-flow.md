# Authentication Flow — Clerk (Web + Mobile)

## 1. Mobile Implementation (`kajal-bakery-mobile`)

- **SDK**: `@clerk/expo` (`4.18.8`) + `expo-secure-store` (built-in `tokenCache` from `@clerk/expo/token-cache`).
- **Provider (`src/app/_layout.tsx`)**: Wraps the app in `<ClerkProvider publishableKey={env.clerkPublishableKey} tokenCache={tokenCache}>`. Only `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` is used; `CLERK_SECRET_KEY` is never present in the mobile app.
- **Session Bridge (`src/services/auth/ClerkSessionSync.tsx`)**:
  - Observes Clerk's `useAuth()` (`isLoaded`, `isSignedIn`, `userId`, `getToken`, `signOut`).
  - Updates `useAuthStore` (`loading | authenticated | unauthenticated`) for navigation guards.
  - Registers `getToken` in `src/services/auth/tokenProvider.ts` so `apiClient` injects `Authorization: Bearer <jwt>` on API requests.
  - Clears TanStack Query cache (`queryClient.clear()`) on user change, sign-out, or unrecoverable `401`.
- **Auth Screens (`src/app/(auth)/`)**:
  - `welcome.tsx`: Entry screen with Sign In, Create Account, and Continue as Guest.
  - `sign-in.tsx`: Email + password sign-in (`useSignIn()`), handling `complete` (`signIn.finalize()`) and `needs_second_factor` / `needs_client_trust` email code verification.
  - `sign-up.tsx`: Registration (`useSignUp()`) with email verification code (`sendEmailCode`, `verifyEmailCode`, `finalize`) and resend support.
  - `forgot-password.tsx`: 3-step password recovery (`create` -> `resetPasswordEmailCode.sendCode` -> `verifyCode` -> `submitPassword` -> `finalize`).
- **Profile & Sign-Out (`src/app/(tabs)/profile.tsx`)**: Displays Clerk user identity and provides Sign Out (`signOut()` + `queryClient.clear()`).

---

## 2. Backend Verification (`kajalProductsNew/src/lib/auth/index.ts`)

- `getAuthenticatedUser(request)` extracts `Authorization: Bearer <jwt>` and verifies cryptographic signature, expiry, and `sub` via `@clerk/nextjs/server` `verifyToken()`.
- `requireUser(request)` enforces `401` JSON on missing/invalid/expired tokens.
- `requireAdmin(request)` checks server-side `ADMIN_USER_IDS`, `org:admin`, or `publicMetadata.role === "admin"` (never client-provided claims).
- All `/api/v1/*` customer resources scope queries by `userId: authUser.userId`.

---

## 3. Session & Error Edge Cases

- **App Restart**: `tokenCache` restores the persisted Clerk session from `expo-secure-store` while `AuthGuardNotice` shows a loading indicator until `isLoaded === true`.
- **Expired / Invalid Token**: `apiClient` retries once on `401` with `getToken({ skipCache: true })`; if still `401`, it triggers `notifyUnauthorized()` to sign out and clear cached data.
- **Network Interruption**: `apiClient` normalizes timeouts (`TIMEOUT_ERROR`) and offline errors (`NETWORK_ERROR`) without clearing the valid local Clerk session.
