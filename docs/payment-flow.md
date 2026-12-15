# Payment Flow — Razorpay & Server-Calculated Pricing

## 1. End-to-End Checkout Sequence (`/api/v1/*`)

1. **Server Quote (Optional Preview)**:
   - `POST /api/v1/orders/quote` with `{ items, addressId? }`.
   - Server fetches `Product` prices from MongoDB, computes `subtotalInPaise`, `deliveryFeeInPaise` (`₹49` = `4900` paise if `< ₹1,000`, `0` if `>= ₹1,000`), `discountInPaise` (`0`), and `totalInPaise`.
2. **Create Order (Idempotent)**:
   - `POST /api/v1/orders` with `{ items, addressId | shippingAddress, customerName?, customerEmail?, customerPhone?, idempotencyKey, platform: "android" }` (or `Idempotency-Key` header).
   - Server recalculates all prices from MongoDB (`computeServerOrderQuote`), creates `Order` (`paymentStatus: "PENDING"`, `orderStatus: "PENDING"`), and enforces unique `(userId, idempotencyKey)`.
3. **Create Razorpay Order**:
   - `POST /api/v1/payments/razorpay/order` with `{ orderId }`.
   - Reuses existing `PAYMENT_INITIATED` `Payment` record if amount matches; otherwise calls `razorpay.orders.create({ amount: order.totalInPaise, currency: "INR", receipt: order.orderNumber })`, saves `Payment`, and updates `Order.paymentStatus = "PAYMENT_INITIATED"`.
   - Returns `{ razorpayOrderId, amountInPaise, currency, keyId, orderNumber, ... }`.
4. **Native Razorpay Checkout (Android)**:
   - Mobile opens `RazorpayCheckout.open({ key: keyId, amount: amountInPaise, currency, order_id: razorpayOrderId, name: "Kajal Bakery", ... })` via `react-native-razorpay` (`v3.0.0`, requires `expo-dev-client`).
   - Mobile receives `{ razorpay_order_id, razorpay_payment_id, razorpay_signature }`.
5. **Verify & Capture Payment**:
   - `POST /api/v1/payments/razorpay/verify` with the 3 Razorpay fields.
   - Server verifies HMAC-SHA256 (`razorpayOrderId|razorpayPaymentId` using `RAZORPAY_KEY_SECRET` with `crypto.timingSafeEqual`), validates `payment.amountInPaise === order.totalInPaise`, marks `Payment` & `Order` as `PAID` (`orderStatus: "PROCESSING"`), and clears `Cart`.
6. **Webhook Reconciliation (Async Safety Net)**:
   - `POST /api/v1/webhooks/razorpay` verifies `x-razorpay-signature` against `RAZORPAY_WEBHOOK_SECRET`, deduplicates via `payment.webhookEventIds`, and handles `payment.captured`, `payment.failed`, `refund.created`, `refund.processed`.

---

## 2. Important Findings

- **Client amounts are ignored** in `/api/v1/orders` and `/api/v1/payments/razorpay/order` — prices always come from MongoDB `Product.priceInPaise`.
- **Gaps to address before production**:
  - `Product.stock` is checked at quote/order creation but **never decremented**.
  - `verifyAndCapturePayment` performs non-transactional writes across `Payment`, `Order`, and `Cart`.
  - Refund webhooks (`refund.created` / `refund.processed`) read `payload.payment.entity.order_id`, which may be absent if Razorpay only sends `payload.refund.entity`.
