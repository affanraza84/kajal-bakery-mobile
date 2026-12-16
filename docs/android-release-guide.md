# Android Release Guide — `kajal-bakery-mobile`

## 1. Android Application Identity (`app.json`)

| Property | Value |
| :--- | :--- |
| **App Name** | `Kajal Bakery` |
| **Application ID / Package** | `com.kajalbakery.mobile` |
| **Version** | `1.0.0` |
| **Version Code** | `1` (increment on every Play Store upload) |
| **Deep Link Scheme** | `kajalbakery` |
| **Splash / Adaptive Icon BG** | `#FAF7F2` |

---

## 2. Permissions & Manifest Queries

- `INTERNET`, `VIBRATE` (standard Expo / Notifications).
- `<queries>` injected by [plugins/withRazorpayUpi.js](file:///Users/affanraza/Developer/kajalProducts/kajal-bakery-mobile/plugins/withRazorpayUpi.js) for `upi://pay` and major Indian UPI apps (GPay, PhonePe, Paytm, BHIM, CRED, Amazon Pay, WhatsApp).
- **Cleartext Traffic**: `android:usesCleartextTraffic` is enabled **only** in `android/app/src/debug/AndroidManifest.xml` for local `http://10.0.2.2:3000` dev; release builds enforce HTTPS.

---

## 3. Release Signing

- **EAS Build (Recommended)**: `eas.json` (`production` profile) generates an AAB and manages the Play App Signing upload keystore in EAS servers.
- **Local Gradle Release**:
  - `./gradlew assembleRelease` → `android/app/build/outputs/apk/release/app-release.apk`
  - `./gradlew bundleRelease` → `android/app/build/outputs/bundle/release/app-release.aab`
  - **Important**: `android/app/build.gradle` currently sets `signingConfig signingConfigs.debug` for `release`. Before uploading a local AAB to Google Play, configure a release upload `.jks` keystore in `gradle.properties` / `signingConfigs.release`.
