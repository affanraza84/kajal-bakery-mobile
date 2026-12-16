# Deployment Guide — Kajal Bakery

## 1. Architecture & Pre-Deployment Prerequisites

Before deploying `kajal-bakery-mobile` to production users:

1. **Backend (`kajalProductsNew` on Vercel)**:
   - Allowlist Vercel serverless IP ranges (`0.0.0.0/0`) in **MongoDB Atlas → Network Access** so `/api/v1/products` and `/api/v1/categories` return `HTTP 200` instead of `500`.
   - Verify `MONGODB_URI`, `MONGODB_DB_NAME=affan`, and `NEXT_PUBLIC_APP_URL=https://kajal-products-new.vercel.app` in Vercel Production Environment Variables.
   - Switch Clerk & Razorpay keys from test (`pk_test_*`, `rzp_test_*`) to live (`pk_live_*`, `rzp_live_*`) in Vercel Production.
   - Restore `Strawberry Bliss` price in MongoDB (`affan.products`, `slug: "strawberry-bliss"`) from `100` paise (`₹1`) back to `289000` paise (`₹2,890`).

2. **Mobile (`kajal-bakery-mobile`)**:
   - Set `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY` (`pk_live_...`) in `.env.production` or EAS Environment Variables.
   - Configure EAS project (`eas init`) and Android release signing credentials (`eas credentials` or a release upload keystore).
   - Never commit `.jks` keystores or private keys to Git.

---

## 2. EAS Cloud Build Commands

```zsh
# 1. Install / run EAS CLI
npx eas-cli@latest login
npx eas-cli@latest init

# 2. Internal Testing APK (staging)
npx eas-cli@latest build --platform android --profile preview

# 3. Production Play Store AAB
npx eas-cli@latest build --platform android --profile production
```

Do **not** run `eas submit` until internal QA passes on the preview APK and production backend health is verified.
