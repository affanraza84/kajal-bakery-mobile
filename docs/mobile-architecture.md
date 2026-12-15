# Mobile Architecture — `kajal-bakery-mobile`

## 1. Stack & Runtime
- **Expo SDK 58** (`expo@~58.1.3`)
- **React Native 0.88.2** (New Architecture enabled)
- **TypeScript** (`strict: true`)
- **Expo Router** (`~58.1.0`) — single file-based routing system under `src/app/`
- **Expo Dev Client** (`~58.0.23`) — required for native modules (e.g., `react-native-razorpay` in checkout phase)

---

## 2. Directory Structure

```text
src/
  app/                  # Expo Router screens and navigators ONLY
    _layout.tsx         # Root Stack + QueryClientProvider + ThemeProvider
    index.tsx           # Redirects to /(tabs)
    (tabs)/             # Primary bottom-tab navigator (Home, Products, Categories, Cart, Orders, Profile)
    (auth)/             # Modal auth stack (sign-in, sign-up)
    products/[id].tsx   # Product detail route
    checkout/index.tsx  # Checkout route (auth-guarded)
    orders/[id].tsx     # Order detail route (auth-guarded)
  components/
    ui/                 # Design-system primitives (Button, Input, Card, LoadingState, ErrorState, EmptyState, BottomSheetModal)
    layout/             # ScreenContainer (SafeArea + ScrollView)
    common/             # Shared domain-agnostic widgets (AuthGuardNotice)
  config/               # Public environment configuration (env.ts)
  constants/            # Legacy/shared constants
  services/
    api/                # Centralized HTTP client, error normalization, TanStack Query client
    auth/               # Token provider abstraction (decoupled from Clerk SDK)
  stores/               # Zustand client-only stores (authStore, uiStore, preferencesStore, cartDraftStore)
  theme/                # Bakery color palette, typography, spacing, radii, shadows, useAppTheme()
  types/                # Shared API envelope and domain types
  utils/                # Pure helpers (formatPaiseToInr)
```

---

## 3. State Management Strategy

We strictly separate **server state** from **client state** to avoid duplicating backend data:

| State Category | Tool | Examples |
| :--- | :--- | :--- |
| **Server State** | **TanStack Query** (`@tanstack/react-query`) | Products, categories, server-hydrated cart (`/api/v1/cart`), orders, addresses, profile, custom orders |
| **Auth Mirror** | **Zustand** (`useAuthStore`) | `{ status, userId }` for navigation guards; actual JWTs stay in Clerk/SecureStore via `tokenProvider` |
| **UI State** | **Zustand** (`useUiStore`) | Active modal IDs, transient toast messages |
| **User Preferences** | **Zustand** (`usePreferencesStore`) | Theme preference (`system \| light \| dark`), haptics toggle |
| **Guest Cart Draft** | **Zustand** (`useCartDraftStore`) | Pre-login `{ productId, quantity }[]` only; never stores prices or totals |

---

## 4. API Client & Auth Abstraction

- `src/services/api/client.ts` wraps `fetch` with:
  - Base URL from `env.apiBaseUrl` (`EXPO_PUBLIC_API_URL`)
  - Configurable timeout (`env.apiTimeoutMs`, default `15000ms`) via `AbortController`
  - Automatic `Authorization: Bearer <token>` injection via `getAccessToken()` in `src/services/auth/tokenProvider.ts`
  - Unwrapping of `{ success: true, data }` and normalization of `{ success: false, error }`, HTTP errors, timeouts, and network errors into `ApiClientError`.

---

## 5. Environment Configuration

Supported environments via `EXPO_PUBLIC_ENV`: `development`, `staging`, `production` (`.env.development`, `.env.staging`, `.env.production`, `.env.example`).
Only `EXPO_PUBLIC_*` variables are read by `src/config/env.ts`; secrets must never be placed in the mobile bundle.
