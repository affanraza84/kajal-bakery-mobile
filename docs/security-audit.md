# Security Audit — `kajalProductsNew`

Inspected source files in `kajalProductsNew/src/app/api/`, `src/lib/`, `src/services/`, `src/models/`, and `src/validations/`.

## Summary of Findings

| Severity | Area | Finding | Location |
| :--- | :--- | :--- | :--- |
| **High** | Inventory / Stock Integrity | `Product.stock` is checked during `computeServerOrderQuote`, but **never decremented** on `createOrder`, `verifyAndCapturePayment`, or webhook capture. Concurrent users can oversell stock. | `src/services/orderService.ts`, `src/services/paymentService.ts` |
| **High** | Legacy Checkout Duplication | `POST /api/orders/checkout` and `POST /api/razorpay/order` lack rate limiting and ignore `idempotencyKey` and `addressId`, allowing duplicate `Order` and `Payment` creation on retries. | `src/app/api/orders/checkout/route.ts`, `src/app/api/razorpay/order/route.ts` |
| **Medium** | Non-Transactional Payment Capture | `verifyAndCapturePayment` updates `Payment`, `Order`, and `Cart` in 3 separate writes without a MongoDB transaction or atomic `findOneAndUpdate` lock on `status !== "PAID"`. | `src/services/paymentService.ts` |
| **Medium** | IDOR on `defaultAddressId` | `updateCustomerProfile` checks `ObjectId.isValid(defaultAddressId)` but does **not** verify that the `Address` belongs to `userId`. | `src/services/profileService.ts` |
| **Medium** | Legacy Cart Unvalidated Input | `GET/POST/PATCH/PUT/DELETE /api/cart` has no Zod validation, no upper bound on `quantity`, and passes no `request` argument to `getAuthenticatedUser()`. | `src/app/api/cart/route.ts` |
| **Medium** | Admin Product Validation & Error Masking | `POST /api/admin/products` does not use `createProductSchema` and catches all errors as `500` instead of calling `handleRouteError(error)`, turning `401`/`403` from `requireAdmin` into `500`. `PATCH /api/admin/products/[id]` also skips Zod validation. | `src/app/api/admin/products/route.ts`, `src/app/api/admin/products/[id]/route.ts` |
| **Medium** | Optional Delivery Address on Order | `createOrder` allows creating an `Order` with `deliveryAddress: undefined` if neither `addressId` nor `shippingAddress` is sent, and `shippingAddress` omits `recipientName` and `phone`. | `src/validations/order.ts`, `src/services/orderService.ts` |
| **Low** | Refund Webhook Payload Path | `reconcileRazorpayWebhook` looks up `payload.payment.entity.order_id`, which may be missing on Razorpay `refund.*` events if only `payload.refund.entity` is present. | `src/services/paymentService.ts` |
| **Low** | Legacy Contact Validation | `POST /api/contact` lacks Zod email/length validation and returns the raw Mongoose document. | `src/app/api/contact/route.ts` |

## Verified Controls (Confirmed Secure in Code)

- **Server-Calculated Prices**: `/api/v1/orders/quote`, `/api/v1/orders`, `/api/v1/payments/razorpay/order`, and `/api/orders/checkout` all calculate totals strictly from MongoDB `Product.priceInPaise`.
- **Razorpay Signatures**: Payment and webhook HMAC-SHA256 signatures are verified using `crypto.timingSafeEqual` against `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`.
- **User Isolation (`/api/v1/*`)**: Orders, payments, addresses, cart, profile, and custom orders all filter by `userId: authUser.userId`.
- **Admin Access**: All `/api/admin/*` routes call `requireAdmin(request)` (checked via `ADMIN_USER_IDS`, `org:admin`, or `publicMetadata.role === "admin"`).
- **Secrets**: No secret keys are returned in API responses (`keyId` returned is the public Razorpay key ID).
