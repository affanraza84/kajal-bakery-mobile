# Authentication Flow — Clerk (Web + Mobile)

## 1. Current Backend Implementation (`kajalProductsNew/src/lib/auth/index.ts`)

The backend already implements dual-mode Clerk verification:

1. **Bearer JWT (Mobile / Native Clients)**:
   - Reads `Authorization: Bearer <token>` from the request header.
   - Calls `verifyToken(token, { secretKey, jwtKey, audience, authorizedParties })` from `@clerk/nextjs/server`.
   - Validates `payload.sub` (Clerk `userId`) and returns `{ userId, authSource: "bearer", orgId, orgRole, sessionClaims }`.
   - Returns `401` JSON on missing, malformed, or expired tokens (no HTML redirects because `src/middleware.ts` only runs `auth.protect()` on `/admin(.*)`).
2. **Cookie Session (Next.js Web)**:
   - Falls back to `auth()` from `@clerk/nextjs/server` when no `Authorization` header is present.

## 2. Mobile Compatibility Assessment

- **Compatible**: Yes — `@clerk/clerk-expo` produces standard Clerk session JWTs via `useAuth().getToken()`, whose `sub` claim matches the Clerk `userId` stored across `Order`, `Payment`, `Cart`, `Address`, `CustomerProfile`, and `CustomOrder`.
- **Same User Across Web & Android**: Signing into the same Clerk account on web and Android resolves to the exact same `userId` (`user_...`), so orders, addresses, cart, and profile are automatically shared.

## 3. Required Configuration & Gaps

1. **Clerk Expo Setup (Mobile)**:
   - Install `@clerk/clerk-expo` + `expo-secure-store` for encrypted token caching on Android.
   - Use `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` (same Clerk instance as web; never put `CLERK_SECRET_KEY` in mobile).
2. **Profile Hydration Gap**:
   - `GET /api/v1/profile` auto-upserts an empty `CustomerProfile` (`{ userId }`) without populating `name`, `email`, or `phone` from Clerk.
   - Mobile should either sync Clerk user details to `PATCH /api/v1/profile` on first sign-in or backend should optionally hydrate from `clerkClient().users.getUser(userId)` on creation.
3. **Optional Token Hardening (Backend)**:
   - `CLERK_AUTHORIZED_PARTIES` and `CLERK_JWT_AUDIENCE` are supported in `verifyClerkToken()`. If configured on the backend, mobile token requests must match.
