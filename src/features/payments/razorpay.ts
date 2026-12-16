import RazorpayCheckout, {
  type RazorpayCheckoutOptions,
  type RazorpayCheckoutSuccessResponse,
} from 'react-native-razorpay';

export { normalizeRazorpaySdkError, type NormalizedRazorpaySdkError } from './pure';

export async function openNativeRazorpayCheckout(
  options: RazorpayCheckoutOptions
): Promise<RazorpayCheckoutSuccessResponse> {
  if (!RazorpayCheckout || typeof RazorpayCheckout.open !== 'function') {
    throw new Error(
      'Razorpay native module is not available. Rebuild the development client with npx expo run:android.'
    );
  }
  return RazorpayCheckout.open(options);
}
