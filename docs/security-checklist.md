# Security Checklist — Kajal Bakery Mobile & Backend

## Mobile Controls (`kajal-bakery-mobile`)
- [x] **No Secrets in Client Bundle**: Verified zero occurrences of `CLERK_SECRET_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, or `MONGODB_URI` in `src/`.
- [x] **Secure Token Storage**: Clerk session tokens stored in `expo-secure-store` via `@clerk/expo/token-cache`.
- [x] **No Client-Trusted Pricing**: All cart totals, delivery fees, and order totals come from `/api/v1/orders/quote` and `/api/v1/orders`.
- [x] **No Client-Trusted Payment**: Native Razorpay SDK success callback is always verified via `POST /api/v1/payments/razorpay/verify` and `GET /api/v1/orders/[id]`.
- [x] **Idempotent Checkout**: Unique `idempotencyKey` sent in both body and `Idempotency-Key` header on `POST /api/v1/orders`.
- [x] **HTTPS in Release**: Cleartext HTTP is restricted to debug builds (`src/debug/AndroidManifest.xml`).

## Remaining Backend Hardening (`kajalProductsNew`)
- [ ] Resolve MongoDB Atlas Network Access / Vercel Production env vars (`500` on `/api/v1/products` & `/api/v1/categories`).
- [ ] Add `Address` ownership verification in `updateCustomerProfile()` (`defaultAddressId` IDOR).
- [ ] Add atomic `Product.stock` decrement on order/payment capture.
- [ ] Fix `POST /api/admin/products` error handler (`handleRouteError`) and add Zod validation on admin product routes.
- [ ] Configure release upload keystore before Google Play submission.
