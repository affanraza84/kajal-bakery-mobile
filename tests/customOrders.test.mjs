import test from 'node:test';
import assert from 'node:assert/strict';

import { validateCustomOrderInput } from '../src/features/custom-orders/validation.ts';

test('validateCustomOrderInput accepts valid custom cake order', () => {
  const errors = validateCustomOrderInput({
    customerName: 'Aarav Sharma',
    customerPhone: '+91 9876543210',
    customerEmail: 'aarav@example.com',
    cakeType: 'Eggless Custom Cake',
    occasion: 'Birthday',
    requestedSize: '1.5 kg',
    flavor: 'Belgian Chocolate',
    designDescription: 'Gold drip with fresh berries',
    referenceImageUrls: ['https://example.com/cake.jpg'],
    messageOnCake: 'Happy Birthday!',
    deliveryDate: '2026-12-25',
  });

  assert.deepEqual(errors, {});
});

test('validateCustomOrderInput rejects invalid fields and malformed reference URLs', () => {
  const errors = validateCustomOrderInput({
    customerName: 'A',
    customerPhone: '123',
    customerEmail: 'not-an-email',
    cakeType: 'Eggless Custom Cake',
    occasion: '',
    requestedSize: '1 kg',
    flavor: '',
    referenceImageUrls: ['not-a-url'],
    deliveryDate: '',
  });

  assert.ok(errors.customerName);
  assert.ok(errors.customerPhone);
  assert.ok(errors.customerEmail);
  assert.ok(errors.occasion);
  assert.ok(errors.flavor);
  assert.ok(errors.deliveryDate);
  assert.ok(errors.referenceImageUrls);
});
