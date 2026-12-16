import test from 'node:test';
import assert from 'node:assert/strict';

import { isPaidOrder } from '../src/features/orders/pure.ts';

test('isPaidOrder includes PAID and refund states, excludes unpaid/failed orders', () => {
  assert.equal(isPaidOrder({ paymentStatus: 'PAID' }), true);
  assert.equal(isPaidOrder({ paymentStatus: 'REFUND_PENDING' }), true);
  assert.equal(isPaidOrder({ paymentStatus: 'REFUNDED' }), true);

  assert.equal(isPaidOrder({ paymentStatus: 'PENDING' }), false);
  assert.equal(isPaidOrder({ paymentStatus: 'PAYMENT_INITIATED' }), false);
  assert.equal(isPaidOrder({ paymentStatus: 'FAILED' }), false);
});
