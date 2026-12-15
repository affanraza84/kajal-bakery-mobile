# Backend API Inventory — `kajalProductsNew`

All 31 route files in `kajalProductsNew/src/app/api/` are catalogued below.

**Classification Legend:**
- **Ready for mobile**: Uses `/api/v1` envelope, `requireUser(request)` Bearer support, and Zod validation.
- **Requires modification**: Works but has contract, validation, or missing-endpoint gaps for mobile.
- **Missing**: Feature exists on web (or is needed by mobile) without a backend API.
- **Security issue**: Contains a security, validation, or error-handling defect.

---

## 1. Versioned Public & Customer API (`/api/v1/*`)

| Method | Endpoint | Auth | Request / Query | Response (`data`) | Errors | Models | Classification |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/products` | Public | Query: `category` (`cake`\|`cookie`), `featured` (`true`\|`false`), `search`, `page` (1+), `limit` (1-100) | `{ products, pagination, source }` | `400` Zod, `500` DB | `Product` | **Ready for mobile** *(blocked in prod by Atlas/Vercel 500)* |
| `GET` | `/api/v1/products/[id]` | Public | Path: ObjectId, `legacyId`, or `slug` | `{ product }` | `400`, `404`, `500` | `Product` | **Ready for mobile** |
| `GET` | `/api/v1/categories` | Public | None | `{ categories: [{ slug, name, count }] }` | `500` DB | `Product` | **Ready for mobile** *(blocked in prod by Atlas/Vercel 500)* |
| `GET` | `/api/v1/cart` | Bearer / Session | None | `{ cart: { items, subtotalInPaise, itemCount } }` | `401`, `500` | `Cart`, `Product` | **Ready for mobile** |
| `POST` | `/api/v1/cart` | Bearer / Session | Body: `{ productId?, legacyId?, quantity? }` | `{ cart }` | `400`, `401`, `404`, `500` | `Cart`, `Product` | **Ready for mobile** |
| `PATCH` | `/api/v1/cart` | Bearer / Session | Body: `{ productId?, legacyId?, quantity }` (`0` removes) | `{ cart }` | `400`, `401`, `404`, `500` | `Cart`, `Product` | **Ready for mobile** |
| `PUT` | `/api/v1/cart` | Bearer / Session | Body: `{ items: [{ productId?, legacyId?, quantity }] }` | `{ cart }` | `400`, `401`, `500` | `Cart`, `Product` | **Ready for mobile** |
| `DELETE` | `/api/v1/cart` | Bearer / Session | Query: `productId?` (omit to clear all) | `{ cart }` | `401`, `500` | `Cart`, `Product` | **Ready for mobile** |
| `GET` | `/api/v1/addresses` | Bearer / Session | None | `{ addresses }` | `401`, `500` | `Address` | **Ready for mobile** |
| `POST` | `/api/v1/addresses` | Bearer / Session | Body: `createAddressSchema` | `{ address }` (`201`) | `400`, `401`, `500` | `Address` | **Ready for mobile** |
| `PATCH` | `/api/v1/addresses/[id]` | Bearer / Session | Path: `id`, Body: `updateAddressSchema` | `{ address }` | `400`, `401`, `404`, `500` | `Address` | **Ready for mobile** |
| `DELETE` | `/api/v1/addresses/[id]` | Bearer / Session | Path: `id` | `{ deleted: true, id }` | `400`, `401`, `404`, `500` | `Address` | **Ready for mobile** |
| `GET` | `/api/v1/profile` | Bearer / Session | None | `{ profile }` (auto-upserts) | `401`, `500` | `CustomerProfile` | **Ready for mobile** |
| `PATCH` | `/api/v1/profile` | Bearer / Session | Body: `{ name?, email?, phone?, defaultAddressId?, metadata? }` | `{ profile }` | `400`, `401`, `500` | `CustomerProfile` | **Security issue** *(no ownership check on `defaultAddressId`)* |
| `POST` | `/api/v1/orders/quote` | Bearer / Session | Body: `{ items, addressId? }` | `{ quote }` | `400`, `401`, `404`, `500` | `Product`, `Address` | **Ready for mobile** |
| `GET` | `/api/v1/orders` | Bearer / Session | Query: `page`, `limit` (max 50) | `{ orders, pagination }` | `400`, `401`, `500` | `Order` | **Ready for mobile** |
| `POST` | `/api/v1/orders` | Bearer / Session | Body: `createOrderSchema`, Header: `Idempotency-Key?` | `{ order, reused }` (`201`/`200`) | `400`, `401`, `404`, `429`, `500` | `Order`, `Product`, `Address` | **Requires modification** *(stock not decremented; `deliveryAddress` optional)* |
| `GET` | `/api/v1/orders/[id]` | Bearer / Session | Path: `id` | `{ order }` | `400`, `401`, `404`, `500` | `Order` | **Ready for mobile** |
| `GET` | `/api/v1/custom-orders` | Bearer / Session | Query: `page`, `limit` | `{ customOrders, pagination }` | `400`, `401`, `500` | `CustomOrder` | **Ready for mobile** |
| `POST` | `/api/v1/custom-orders` | Bearer / Session | Body: `createCustomOrderSchema` | `{ customOrder }` (`201`) | `400`, `401`, `429`, `500` | `CustomOrder` | **Ready for mobile** |
| `GET` | `/api/v1/custom-orders/[id]` | Bearer / Session | Path: `id` | `{ customOrder }` | `400`, `401`, `404`, `500` | `CustomOrder` | **Ready for mobile** |
| `POST` | `/api/v1/payments/razorpay/order` | Bearer / Session | Body: `{ orderId }` | `{ paymentId, paymentNumber, orderId, orderNumber, razorpayOrderId, amountInPaise, amountInRupees, currency, keyId, reused }` | `400`, `401`, `404`, `409`, `429`, `500` | `Order`, `Payment` | **Ready for mobile** |
| `POST` | `/api/v1/payments/razorpay/verify` | Bearer / Session | Body: `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }` | `{ alreadyVerified, payment, order }` | `400`, `401`, `404`, `409`, `429`, `500` | `Payment`, `Order`, `Cart` | **Requires modification** *(non-transactional; no stock decrement)* |
| `POST` | `/api/v1/webhooks/razorpay` | Razorpay HMAC | Raw JSON + `x-razorpay-signature` + `x-razorpay-event-id?` | `{ received, processed?, duplicate? }` | `400`, `409`, `500` | `Payment`, `Order` | **Requires modification** *(refund webhook payload lookup gap)* |

---

## 2. Legacy Endpoints (`/api/*` — Do Not Use in Mobile)

| Method | Endpoint | Auth | Notes | Classification |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/products`, `/api/products/[id]` | Public | Delegates to `/api/v1/products` | **Requires modification** (deprecated alias) |
| `GET/POST/PATCH/PUT/DELETE` | `/api/cart` | Bearer / Session | No Zod validation, no max quantity cap, different shape (`totalAmount` vs `subtotalInPaise`) | **Security issue** (unbounded quantity) |
| `GET` | `/api/orders` | Bearer / Session | Unpaginated wrapper around `listUserOrders` | **Requires modification** (use `/api/v1/orders`) |
| `POST` | `/api/orders/checkout` | Bearer / Session | No rate limit; ignores `idempotencyKey` and `addressId`; can create duplicate orders | **Security issue** (duplicate orders / no rate limit) |
| `POST` | `/api/orders/verify` | Bearer / Session | No rate limit; delegates to `markOrderPaid` | **Requires modification** (use `/api/v1/payments/razorpay/verify`) |
| `POST` | `/api/razorpay/order` | Bearer / Session | No rate limit; ignores `idempotencyKey` when creating inline order | **Security issue** (no rate limit / duplicate orders) |
| `POST` | `/api/webhooks/razorpay` | Razorpay HMAC | Delegates to `/api/v1/webhooks/razorpay` | **Requires modification** (alias) |
| `POST` | `/api/contact` | Public (rate-limited) | No Zod/email validation; returns raw Mongoose doc | **Requires modification** (add `/api/v1/contact`) |

---

## 3. Admin Endpoints (`/api/admin/*` — Not for Customer Mobile App)

| Method | Endpoint | Auth | Notes | Classification |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/orders`, `/api/admin/orders/[id]` | `requireAdmin` | Lists all orders / fetches any order | Ready (Admin web only) |
| `PATCH` | `/api/admin/orders/[id]` | `requireAdmin` | Transitions `orderStatus` via `canTransitionOrderStatus` | Ready (Admin web only) |
| `GET/POST` | `/api/admin/products` | `requireAdmin` | `POST` lacks Zod validation and catches `requireAdmin` errors as `500` instead of `401`/`403` | **Security issue** (validation & error masking) |
| `PATCH/DELETE` | `/api/admin/products/[id]` | `requireAdmin` | `PATCH` lacks Zod validation (`priceInPaise`/`stock` unchecked) | **Security issue** (missing validation) |
| `GET/DELETE` | `/api/admin/contacts` | `requireAdmin` | Lists/deletes contact inquiries | Ready (Admin web only) |
| `GET/PATCH` | `/api/admin/custom-orders`, `/api/admin/custom-orders/[id]` | `requireAdmin` | Lists/updates custom cake requests | Ready (Admin web only) |

---

## 4. Missing Endpoints Needed for Mobile

| Endpoint | Purpose | Classification |
| :--- | :--- | :--- |
| `POST /api/v1/contact` | Standardized `v1` contact form submission with Zod validation | **Missing** |
| `GET / POST /api/v1/reviews` | Persist product reviews in MongoDB (currently `ReviewContext.tsx` is static client-side state only) | **Missing** |
| `GET /api/v1/health` | Lightweight health + DB readiness endpoint for mobile/monitoring diagnostics | **Missing** |
