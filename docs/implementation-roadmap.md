# Implementation Roadmap — Kajal Bakery Mobile

## Phase 0 — Environment & Expo Setup (Completed)
- Expo SDK 58 + TypeScript + Expo Router + `expo-dev-client` + ESLint + Android prebuild configured.

## Phase 1 — Architecture & Backend Audit (Current Phase)
- Complete backend, API, DB, auth, payment, and security audit documented in `docs/`.

## Phase 2 — Backend Fixes & Production Stabilization (Recommended Before Mobile Checkout)
1. Fix Vercel Production MongoDB Atlas connectivity (`0.0.0.0/0` allowlist + verify `MONGODB_URI` / `MONGODB_DB_NAME=affan` + deploy `normalizeImagePath()` fix).
2. Fix `updateCustomerProfile` `defaultAddressId` ownership check, `POST /api/admin/products` error handling, and atomic stock decrement.
3. Add `POST /api/v1/contact` (and `GET/POST /api/v1/reviews` if reviews are required on mobile).

## Phase 3 — Mobile Core: API Client, Clerk Auth & Navigation Shell
- Install `@clerk/clerk-expo` and `expo-secure-store`.
- Implement typed `apiClient` with Bearer token injection, standard error handling, and `EXPO_PUBLIC_API_URL` config.
- Implement Sign In / Sign Up / Session persistence and bottom tab navigation (`Home`, `Catalog`, `Cart`, `Orders`, `Profile`).

## Phase 4 — Product Catalog, Search & Details
- Connect `GET /api/v1/products`, `GET /api/v1/categories`, and `GET /api/v1/products/[id]` with loading, empty, and error states.

## Phase 5 — Server-Synced Cart, Profile & Address Book
- Connect `/api/v1/cart`, `/api/v1/profile`, and `/api/v1/addresses`.

## Phase 6 — Checkout & Razorpay Native Integration
- Integrate `react-native-razorpay@3.0.0` (rebuild `expo-dev-client` via `npx expo run:android`).
- Implement Quote → Create Order (`idempotencyKey`, `platform: "android"`) → Create Razorpay Order → Native Checkout → Verify Payment.

## Phase 7 — Orders, Custom Cake Orders & Polish
- Order history & status tracking (`/api/v1/orders`), Custom Cake request form (`/api/v1/custom-orders`), and end-to-end Android emulator verification.
