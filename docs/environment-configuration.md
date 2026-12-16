# Environment Configuration — `kajal-bakery-mobile`

Only `EXPO_PUBLIC_*` variables are read by [src/config/env.ts](file:///Users/affanraza/Developer/kajalProducts/kajal-bakery-mobile/src/config/env.ts). Private backend credentials (`CLERK_SECRET_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `MONGODB_URI`) must **never** be placed in mobile `.env.*` files.

| Variable | Development (`.env.development`) | Staging (`.env.staging`) | Production (`.env.production`) |
| :--- | :--- | :--- | :--- |
| `EXPO_PUBLIC_ENV` | `development` | `staging` | `production` |
| `EXPO_PUBLIC_API_URL` | `http://10.0.2.2:3000` | `https://staging-kajal-products.example.com` *(placeholder)* | `https://kajal-products-new.vercel.app` |
| `EXPO_PUBLIC_API_TIMEOUT_MS` | `15000` | `15000` | `15000` |
| `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` | `pk_test_...` | Set staging `pk_test_...` | Set live `pk_live_...` *(currently empty)* |
