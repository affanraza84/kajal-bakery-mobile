# Component & Design System Guidelines — `kajal-bakery-mobile`

## 1. Visual Identity & Theme Tokens (`src/theme/tokens.ts`)

Kajal Bakery uses a warm, artisan bakery palette supporting both light and dark modes via `useAppTheme()`:

- **Light**: Warm Ivory background (`#FAF7F2`), Crisp White surface (`#FFFFFF`), Espresso text (`#2C1E16`), Terracotta Caramel primary (`#B85D3B`), Warm Gold accent (`#D4A373`).
- **Dark**: Deep Espresso background (`#181310`), Warm Cocoa surface (`#241D18`), Cream text (`#F7F1E8`), Soft Terracotta primary (`#D47B58`).
- **Spacing scale**: `xs (4)`, `sm (8)`, `md (12)`, `lg (16)`, `xl (24)`, `xxl (32)`, `xxxl (48)`.
- **Border radii**: `sm (8)`, `md (12)`, `lg (16)`, `xl (24)`, `full (9999)`.
- **Typography**: `display`, `h1`, `h2`, `h3`, `body`, `bodyMedium`, `caption`, `label`, `mono`.
- **Shadows**: `Shadows.sm`, `Shadows.md`, `Shadows.lg` (cross-platform iOS shadow + Android `elevation`).

Always consume tokens via `useAppTheme()` and `Spacing` / `Typography` / `Radii` / `Shadows` — never hardcode hex colors inside screens or components.

---

## 2. Reusable Primitives (`src/components/ui/`)

| Component | Purpose | Key Props |
| :--- | :--- | :--- |
| `Button` | Primary/secondary actions | `variant` (`primary \| secondary \| outline \| ghost \| danger`), `size` (`sm \| md \| lg`), `loading`, `fullWidth` |
| `Input` | Text fields with validation | `label`, `helperText`, `error`, focus border highlight |
| `Card` | Content containers | `variant` (`elevated \| outlined \| filled`) |
| `LoadingState` | Async loading feedback | `message`, `fullScreen` |
| `ErrorState` | Recoverable API/network errors | `title`, `message`, `onRetry`, `retryLabel` |
| `EmptyState` | Zero-data / auth-prompt views | `title`, `description`, `actionLabel`, `onAction` |
| `BottomSheetModal` | Cross-platform modal sheet | `visible`, `title`, `onClose`, backdrop dismiss, safe-area bottom padding |

---

## 3. Screen & Layout Rules

1. Wrap every screen in `ScreenContainer` (`src/components/layout/ScreenContainer.tsx`) to handle `SafeAreaView` edges and consistent `Spacing.lg` padding.
2. Every data-driven screen must explicitly render:
   - `LoadingState` while fetching
   - `ErrorState` with `onRetry` on failure
   - `EmptyState` when the list/resource is empty
3. Protected routes (`cart`, `orders`, `profile`, `checkout`, `orders/[id]`) must check `useAuthStore((s) => s.status)` and render `AuthGuardNotice` when unauthenticated.
4. Keep `src/app/` files thin: route files compose screens and pass navigation params; business/API hooks belong in `src/features/*` and `src/services/*`.
