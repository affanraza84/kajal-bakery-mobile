import test from 'node:test';
import assert from 'node:assert/strict';

import { validateAddressForm } from '../src/features/addresses/validation.ts';
import { formatPaiseToInr } from '../src/utils/formatCurrency.ts';

test('validateAddressForm accepts valid Indian delivery address', () => {
  const errors = validateAddressForm({
    label: 'Home',
    recipientName: 'Aarav Sharma',
    phone: '+91 9876543210',
    line1: 'Flat 402, Sunshine Residency',
    line2: 'MG Road',
    city: 'Mumbai',
    state: 'Maharashtra',
    postalCode: '400001',
    country: 'India',
    deliveryInstructions: 'Call on arrival',
    isDefault: true,
  });

  assert.deepEqual(errors, {});
});

test('validateAddressForm rejects invalid fields', () => {
  const errors = validateAddressForm({
    label: 'Home',
    recipientName: 'A',
    phone: '123',
    line1: '12',
    city: 'M',
    state: 'M',
    postalCode: '12',
    country: 'India',
    isDefault: false,
  });

  assert.ok(errors.recipientName);
  assert.ok(errors.phone);
  assert.ok(errors.line1);
  assert.ok(errors.city);
  assert.ok(errors.state);
  assert.ok(errors.postalCode);
});

test('formatPaiseToInr formats integer paise accurately', () => {
  assert.equal(formatPaiseToInr(0), '₹0');
  assert.equal(formatPaiseToInr(4900), '₹49');
  assert.equal(formatPaiseToInr(100000), '₹1,000');
  assert.equal(formatPaiseToInr(289000), '₹2,890');
  assert.equal(formatPaiseToInr(289050), '₹2,890.50');
});
