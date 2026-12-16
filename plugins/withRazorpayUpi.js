const { withAndroidManifest } = require('expo/config-plugins');

const UPI_PACKAGES = [
  'com.google.android.apps.nbu.paisa.user', // Google Pay
  'com.phonepe.app', // PhonePe
  'net.one97.paytm', // Paytm
  'in.org.npci.upiapp', // BHIM
  'com.dreamplug.androidapp', // CRED
  'in.amazon.mShop.android.shopping', // Amazon Pay
  'com.whatsapp', // WhatsApp Pay
];

/**
 * Expo config plugin to declare Android 11+ <queries> for UPI intent apps
 * so Razorpay Standard Checkout can discover and launch installed UPI apps.
 */
function withRazorpayUpi(config) {
  return withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults.manifest;
    if (!manifest.queries) {
      manifest.queries = [{}];
    }
    const queries = manifest.queries[0];

    if (!queries.intent) {
      queries.intent = [];
    }

    const hasUpiIntent = queries.intent.some((intent) =>
      intent.data?.some(
        (d) => d.$?.['android:scheme'] === 'upi' && d.$?.['android:host'] === 'pay'
      )
    );

    if (!hasUpiIntent) {
      queries.intent.push({
        action: [{ $: { 'android:name': 'android.intent.action.VIEW' } }],
        data: [{ $: { 'android:scheme': 'upi', 'android:host': 'pay' } }],
      });
    }

    if (!queries.package) {
      queries.package = [];
    }

    for (const pkg of UPI_PACKAGES) {
      const exists = queries.package.some((p) => p.$?.['android:name'] === pkg);
      if (!exists) {
        queries.package.push({ $: { 'android:name': pkg } });
      }
    }

    return modConfig;
  });
}

module.exports = withRazorpayUpi;
