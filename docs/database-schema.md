# Database Schema — MongoDB (`affan`)

All models live in `kajalProductsNew/src/models/` using Mongoose `8.9.6`. Database name defaults to `process.env.MONGODB_DB_NAME || "affan"`.

## 1. Collections Overview

| Collection | Model File | Primary Key / Unique Indexes | User-Scoped |
| :--- | :--- | :--- | :--- |
| `products` | `Product.ts` | `_id`, `slug` (unique), `legacyId` (unique sparse) | No (public read, admin write) |
| `carts` | `Cart.ts` | `_id`, `userId` (unique) | Yes (`userId`) |
| `addresses` | `Address.ts` | `_id`, index `(userId, isDefault)` | Yes (`userId`) |
| `customerprofiles` | `CustomerProfile.ts` | `_id`, `userId` (unique) | Yes (`userId`) |
| `orders` | `Order.ts` | `_id`, `orderNumber` (unique), `razorpayOrderId` (unique sparse), `(userId, idempotencyKey)` (unique sparse) | Yes (`userId`) |
| `payments` | `Payment.ts` | `_id`, `paymentNumber` (unique), `razorpayOrderId` (unique), `razorpayPaymentId` (sparse) | Yes (`userId`) |
| `customorders` | `CustomOrder.ts` | `_id`, index `(userId, createdAt)` | Yes (`userId`) |
| `contacts` | `Contact.ts` | `_id` | No (public write, admin read/delete) |

---

## 2. Schema Details

### `Product`
- `name` (String, 2–120), `slug` (String, unique lowercase), `description` (String)
- `priceInPaise` (Integer >= 100), `category` (`"cake" | "cookie"`), `ingredients` (`string[]`)
- `images` (`string[]`, min 1), `isFeatured` (Boolean), `isAvailable` (Boolean), `stock` (Integer >= 0, default 50)
- `legacyId` (Number, optional unique sparse)
- Indexes: `{ category: 1, isAvailable: 1, isFeatured: 1 }`, text index on `{ name, description }`.

### `Order`
- `orderNumber` (String, unique, e.g. `KB-YYYYMMDD-HEX`)
- `userId` (String, Clerk user ID, indexed)
- `customerName`, `customerEmail`, `customerPhone` (optional Strings)
- `items`: `[{ productId (ObjectId -> Product), legacyId?, name, slug, quantity (>=1), unitPriceInPaise (>=100), lineTotalInPaise (>=100), image }]`
- `subtotalInPaise`, `deliveryFeeInPaise`, `discountInPaise` (default 0), `totalInPaise`, `currency` (default `"INR"`)
- `deliveryAddress`: embedded snapshot `{ addressId?, label?, recipientName?, phone?, line1, line2?, city, state, postalCode, country?, deliveryInstructions? }`
- `paymentStatus`: `"PENDING" | "PAYMENT_INITIATED" | "PAID" | "FAILED" | "REFUND_PENDING" | "REFUNDED"`
- `orderStatus`: `"PENDING" | "PROCESSING" | "READY" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED"`
- `razorpayOrderId`, `razorpayPaymentId`, `razorpaySignature`, `idempotencyKey`, `platform` (`"web" | "android"`)

### `Payment`
- `paymentNumber` (String, unique, `PAY-YYYYMMDD-HEX`)
- `userId` (String, indexed), `orderId` (ObjectId -> `Order`, indexed)
- `razorpayOrderId` (String, unique), `razorpayPaymentId` (String, sparse)
- `amountInPaise` (Number >= 100), `currency` (default `"INR"`)
- `status`: `PAYMENT_STATUSES` (default `"PAYMENT_INITIATED"`)
- `verification`: `{ verifiedAt?, method?: "signature" | "webhook", signatureValid? }`
- `webhookEventIds`: `string[]`, `failureReason?`

### `Cart`, `Address`, `CustomerProfile`, `CustomOrder`, `Contact`
- `Cart`: `userId` (unique), `items: [{ productId -> Product, legacyId?, quantity >= 1 }]`.
- `Address`: `userId`, `label`, `recipientName`, `phone`, `line1`, `line2?`, `city`, `state`, `postalCode`, `country` (default `"India"`), `deliveryInstructions?`, `isDefault`.
- `CustomerProfile`: `userId` (unique), `name?`, `email?`, `phone?`, `defaultAddressId?` (-> `Address`), `metadata?`.
- `CustomOrder`: `userId`, `customerName`, `customerPhone`, `customerEmail?`, `cakeType`, `occasion`, `requestedSize`, `flavor`, `designDescription?`, `referenceImageUrls` (`string[]`), `messageOnCake?`, `deliveryDate`, `adminNotes?`, `status` (`"SUBMITTED" | "REVIEWED" | "QUOTED" | "CONFIRMED" | "CANCELLED"`).
- `Contact`: `name`, `email`, `subject`, `message`, `createdAt`.
