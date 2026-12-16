import test from 'node:test';
import assert from 'node:assert/strict';

import { normalizeRazorpaySdkError } from '../src/features/payments/pure.ts';

test('normalizeRazorpaySdkError detects user payment cancellation', () => {
  const cancelledByCode = normalizeRazorpaySdkError({
    code: 0,
    description: 'Payment Cancelled',
  });
  assert.equal(cancelledByCode.cancelled, true);

  const cancelledByReason = normalizeRazorpaySdkError({
    code: 'BAD_REQUEST_ERROR',
    error: { reason: 'payment_cancelled', description: 'User cancelled payment' },
  });
  assert.equal(cancelledByReason.cancelled, true);
});

test('normalizeRazorpaySdkError normalizes payment failure without leaking raw objects', () => {
  const failed = normalizeRazorpaySdkError({
    code: 2,
    description: 'Payment failed due to insufficient funds',
  });
  assert.equal(failed.cancelled, false);
  assert.equal(failed.message, 'Payment failed due to insufficient funds');

  const fallback = normalizeRazorpaySdkError(null);
  assert.equal(fallback.cancelled, false);
  assert.ok(fallback.message.length > 0);
});
