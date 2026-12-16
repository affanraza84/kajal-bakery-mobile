export interface NormalizedRazorpaySdkError {
  cancelled: boolean;
  message: string;
  code?: number | string;
}

/**
 * Normalizes errors returned by `react-native-razorpay` SDK without exposing raw internal payloads.
 */
export function normalizeRazorpaySdkError(err: unknown): NormalizedRazorpaySdkError {
  if (!err || typeof err !== 'object') {
    return {
      cancelled: false,
      message: 'Payment could not be completed. Please try again.',
    };
  }

  const record = err as {
    code?: number | string;
    description?: string;
    message?: string;
    error?: { reason?: string; description?: string };
  };

  const description =
    record.error?.description || record.description || record.message || '';

  const isCancelled =
    record.code === 0 ||
    record.code === '0' ||
    record.code === 'PAYMENT_CANCELLED' ||
    /cancel/i.test(description) ||
    record.error?.reason === 'payment_cancelled';

  if (isCancelled) {
    return {
      cancelled: true,
      code: record.code,
      message: 'Payment was cancelled. You can retry anytime using your saved order.',
    };
  }

  return {
    cancelled: false,
    code: record.code,
    message: description || 'Payment failed. Please try again or use another method.',
  };
}
