# Testing Guide — `kajal-bakery-mobile`

## 1. Automated Checks

```zsh
# TypeScript strict mode
npx tsc --noEmit

# ESLint (Expo flat config)
npx expo lint

# Expo SDK & config diagnostics
npx expo-doctor

# Mobile unit tests (auth tokenProvider, products, addresses, custom orders, Razorpay error normalization)
node --test tests/*.test.mjs

# Backend unit tests (in kajalProductsNew)
npm --prefix ../kajalProductsNew test
```

## 2. Android Emulator & Device Smoke Checklist

1. **Auth**: Sign up with email verification, sign in, password recovery, session persistence across app restart, sign out.
2. **Catalog**: Home discovery sections, category filtering, search, sort, product details, image fallback.
3. **Cart & Addresses**: Add/update/remove/clear cart, guest cart persistence across restart, merge on sign-in, add/edit/delete/default address.
4. **Checkout & Razorpay (Test Mode)**: Server quote calculation, idempotent order creation, Razorpay UPI (`success@razorpay`), cancellation recovery, payment verification.
5. **Orders & Support**: Order timeline, reorder, custom cake request submission, contact support inquiry.
