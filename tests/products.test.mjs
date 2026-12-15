import test from 'node:test';
import assert from 'node:assert/strict';

import {
  isValidProduct,
  resolveImageUrlWithBase,
  sortProducts,
} from '../src/features/products/pure.ts';

const sampleProducts = [
  {
    id: '675c0001',
    name: 'Belgian Chocolate Cake',
    slug: 'belgian-chocolate-cake',
    description: 'Rich chocolate sponge.',
    priceInPaise: 289000,
    priceInRupees: 2890,
    category: 'cake',
    ingredients: ['Cocoa', 'Cream'],
    images: ['https://example.com/cake1.jpg'],
    imagePaths: ['/images/products/cake1.jpg'],
    isFeatured: true,
    isAvailable: true,
    stock: 50,
    createdAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: '675c0002',
    name: 'Butter Almond Cookies',
    slug: 'butter-almond-cookies',
    description: 'Crisp almond cookies.',
    priceInPaise: 85000,
    priceInRupees: 850,
    category: 'cookie',
    ingredients: ['Butter', 'Almonds'],
    images: ['https://example.com/cookie1.jpg'],
    imagePaths: ['/images/products/cookie1.jpg'],
    isFeatured: false,
    isAvailable: true,
    stock: 30,
    createdAt: '2026-12-14T10:00:00.000Z',
  },
];

test('isValidProduct accepts valid backend product payloads', () => {
  assert.equal(isValidProduct(sampleProducts[0]), true);
  assert.equal(isValidProduct(sampleProducts[1]), true);
});

test('isValidProduct rejects invalid or malformed product payloads', () => {
  assert.equal(isValidProduct(null), false);
  assert.equal(isValidProduct({ id: '1', name: 'Test' }), false);
  assert.equal(
    isValidProduct({ id: '1', name: 'Test', priceInPaise: 'bad', category: 'cake' }),
    false
  );
  assert.equal(
    isValidProduct({ id: '1', name: 'Test', priceInPaise: 1000, category: 'pastry' }),
    false
  );
});

test('sortProducts sorts by price_asc, price_desc, and newest without mutating input', () => {
  const asc = sortProducts(sampleProducts, 'price_asc');
  assert.equal(asc[0].id, '675c0002');
  assert.equal(asc[1].id, '675c0001');

  const desc = sortProducts(sampleProducts, 'price_desc');
  assert.equal(desc[0].id, '675c0001');

  const newest = sortProducts(sampleProducts, 'newest');
  assert.equal(newest[0].id, '675c0002');

  // Original array order untouched
  assert.equal(sampleProducts[0].id, '675c0001');
});

test('resolveImageUrlWithBase rewrites localhost and relative paths for Android emulator', () => {
  assert.equal(
    resolveImageUrlWithBase('http://10.0.2.2:3000', 'http://localhost:3000/images/products/cake1.jpg'),
    'http://10.0.2.2:3000/images/products/cake1.jpg'
  );
  assert.equal(
    resolveImageUrlWithBase('http://10.0.2.2:3000', undefined, '/images/products/cookie1.jpg'),
    'http://10.0.2.2:3000/images/products/cookie1.jpg'
  );
  assert.equal(
    resolveImageUrlWithBase('http://10.0.2.2:3000', 'https://kajal-products-new.vercel.app/images/products/cake1.jpg'),
    'https://kajal-products-new.vercel.app/images/products/cake1.jpg'
  );
  assert.equal(resolveImageUrlWithBase('http://10.0.2.2:3000', '', ''), null);
});
