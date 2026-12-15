# Mobile Integration Plan (`kajal-bakery-mobile`)

## 1. API Consumption Strategy

- Consume **only `/api/v1/*`** endpoints (never legacy `/api/cart`, `/api/orders/checkout`, `/api/razorpay/order`, or `/api/admin/*`).
- Base URL configured via `EXPO_PUBLIC_API_URL` (`src/config/env.ts`):
  - Android emulator local dev: `http://10.0.2.2:3000`
  - Staging / Production: `https://kajal-products-new.vercel.app` (once Atlas/Vercel 500 is resolved).
- Standard response unwrapping:
  - Success: `{ success: true, data: T }`
  - Error: `{ success: false, error: { code, message, fields? } }`

## 2. Authentication Integration

- Use `@clerk/clerk-expo` with `expo-secure-store` token cache.
- Attach `Authorization: Bearer <token>` on all authenticated requests via an API client wrapper calling Clerk's `getToken()`.
- On `401`, refresh token or prompt sign-in; never store secrets in the app.

## 3. Feature Mapping

| Mobile Screen / Flow | Backend Endpoint(s) | Notes |
| :--- | :--- | :--- |
| Home / Catalog / Search | `GET /api/v1/products`, `GET /api/v1/categories` | Use `images` (resolved absolute URLs) |
| Product Detail | `GET /api/v1/products/[id]` | Supports ObjectId, `legacyId`, or `slug` |
| Cart | `GET/POST/PATCH/PUT/DELETE /api/v1/cart` | Server-hydrated items + `subtotalInPaise` |
| Addresses | `GET/POST /api/v1/addresses`, `PATCH/DELETE /api/v1/addresses/[id]` | Select or create delivery address |
| Profile | `GET/PATCH /api/v1/profile` | Sync Clerk name/email on first login |
| Checkout & Payment | `POST /api/v1/orders/quote`, `POST /api/v1/orders` (`platform: "android"` + `idempotencyKey`), `POST /api/v1/payments/razorpay/order`, `POST /api/v1/payments/razorpay/verify` | Use `react-native-razorpay@3.0.0` in `expo-dev-client` |
| Orders History & Detail | `GET /api/v1/orders`, `GET /api/v1/orders/[id]` | Paginated list + status tracking |
| Custom Cake Request | `GET/POST /api/v1/custom-orders`, `GET /api/v1/custom-orders/[id]` | Authenticated customer requests |
| Contact / Reviews | `POST /api/contact` (or new `/api/v1/contact`), Reviews API missing | Needs backend `/api/v1/contact` & `/api/v1/reviews` if in scope |

## 4. Compatibility & Blockers

1. **Production HTTP 500 Blocker**: Resolve MongoDB Atlas IP allowlist / Vercel env vars so `/api/v1/products` and `/api/v1/categories` return `200`, and deploy `normalizeImagePath()` fix in `kajalProductsNew`.
2. **Client-Side Order/Delivery Guard**: Always require `addressId` or complete `shippingAddress` before calling `POST /api/v1/orders`.
