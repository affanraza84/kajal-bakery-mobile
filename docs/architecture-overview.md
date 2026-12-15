# Architecture Overview — Kajal Bakery

## 1. System Context

Kajal Bakery consists of two repositories sharing a single backend and MongoDB database:

1. **Web & Backend (`kajalProductsNew`)**: Next.js 15 (App Router, React 19, TypeScript) serving:
   - Customer-facing Next.js web storefront (`/`, `/products`, `/cart`, `/checkout`, `/orders`, `/custom-order`, `/contact`).
   - Admin dashboard (`/admin/*`).
   - REST APIs (`/api/v1/*`, legacy `/api/*`, and `/api/admin/*`).
   - Static product images under `public/images/products/*`.
2. **Mobile App (`kajal-bakery-mobile`)**: Expo SDK 58 / React Native 0.88.2 / TypeScript / Expo Router Android application consuming the `kajalProductsNew` `/api/v1/*` backend over HTTPS with Clerk Bearer JWT authentication.

---

## 2. High-Level Architecture

```mermaid
flowchart LR
  Mobile["kajal-bakery-mobile (Expo / React Native Android)"] -->|HTTPS + Bearer JWT| API["kajalProductsNew (Next.js App Router API)"]
  Web["kajalProductsNew (Next.js Web App)"] -->|Session Cookie| API
  Clerk["Clerk Auth"] <-->|JWT Verification / User Lookup| API
  Mobile <-->|Native Sign-In & getToken| Clerk
  API <-->|Mongoose ODM| Mongo[("MongoDB Atlas (db: affan)")]
  API <-->|Orders & HMAC Verification| Razorpay["Razorpay API"]
  Mobile <-->|Native Checkout SDK| Razorpay
  Razorpay -->|Webhooks| API
```

---

## 3. Backend Layering (`kajalProductsNew`)

- **Middleware (`src/middleware.ts`)**: Runs `clerkMiddleware`. Only protects `/admin(.*)` browser pages with `auth.protect()`. API routes are **not** redirected by middleware; each route enforces JSON `401`/`403` via `requireUser(request)` or `requireAdmin(request)`.
- **Auth (`src/lib/auth/index.ts`)**: Dual-mode authentication supporting:
  1. `Authorization: Bearer <jwt>` (verified via `@clerk/nextjs/server` `verifyToken()`).
  2. Next.js Clerk session cookies (`auth()`).
- **Database (`src/lib/dbConnect.ts`)**: Cached Mongoose connection (`dbName: process.env.MONGODB_DB_NAME || "affan"`, `bufferCommands: false`, `serverSelectionTimeoutMS: 5000`).
- **Validation (`src/validations/*.ts`)**: Zod v4 schemas for `v1` endpoints.
- **Services (`src/services/*.ts`)**: Domain logic for products, orders, payments, addresses, profiles, custom orders, and admin metrics.
- **Pure Business Rules (`src/lib/orderRules.ts`, `src/lib/paymentRules.ts`)**: Server-side pricing (paise), delivery fee (`₹49` under `₹1,000`, free at `₹1,000+`), order status state machine, and Razorpay HMAC-SHA256 verification.
- **Rate Limiting (`src/lib/rateLimit.ts`)**: Distributed Upstash Redis REST sliding window with in-memory fallback.
- **Response Envelope (`src/utils/apiResponse.ts`)**: Standardized `{ success: true, data }` and `{ success: false, error: { code, message, fields? } }` for `v1` routes.

---

## 4. Production Connectivity Findings (`/api/v1/products` & `/api/v1/categories` HTTP 500)

- **Confirmed Cause**: Both `getActiveProducts()` and `getCategories()` in `src/lib/productService.ts` have an explicit `if (!process.env.MONGODB_URI)` static-fallback branch that returns HTTP `200`. Returning HTTP `500` (`INTERNAL_ERROR`) in production proves `MONGODB_URI` is set in Vercel Production and `dbConnect()` (`mongoose.connect`) is throwing at runtime. Local testing documented in `kajalProductsNew/PRODUCT_VISIBILITY_BUG_REPORT.md` confirmed the same `MONGODB_URI` connects locally (`readyState: 1`, 15 products).
- **Likely Production Root Causes**:
  1. MongoDB Atlas **Network Access IP Allowlist** blocking Vercel's dynamic serverless IPs (`0.0.0.0/0` not allowlisted).
  2. Mismatched `MONGODB_URI` or `MONGODB_DB_NAME` in Vercel Production environment variables.
- **Secondary Image Issue (Confirmed in DB)**: All 15 seeded `products` documents in Atlas stored transient preview URLs (`https://kajal-products-rjnorcoox-mohammad-affan-razas-projects.vercel.app/images/products/*.jpg`), which return HTTP `302` SSO redirects. `normalizeImagePath()` was added locally in `kajalProductsNew/src/lib/productService.ts` (pending push/deploy).
