import test from 'node:test';
import assert from 'node:assert/strict';

import {
  getAccessToken,
  notifyUnauthorized,
  registerTokenGetter,
  registerUnauthorizedHandler,
} from '../src/services/auth/tokenProvider.ts';

test('tokenProvider returns null when no getter is registered', async () => {
  registerTokenGetter(null);
  const token = await getAccessToken();
  assert.equal(token, null);
});

test('tokenProvider delegates to registered getter and forwards skipCache', async () => {
  const calls = [];
  registerTokenGetter(async (options) => {
    calls.push(options?.skipCache);
    return options?.skipCache ? 'fresh-jwt' : 'cached-jwt';
  });

  assert.equal(await getAccessToken(), 'cached-jwt');
  assert.equal(await getAccessToken({ skipCache: true }), 'fresh-jwt');
  assert.deepEqual(calls, [undefined, true]);

  registerTokenGetter(null);
});

test('tokenProvider swallows getter errors safely without leaking', async () => {
  registerTokenGetter(async () => {
    throw new Error('SecureStore unavailable');
  });

  const token = await getAccessToken();
  assert.equal(token, null);

  registerTokenGetter(null);
});

test('notifyUnauthorized invokes registered handler', async () => {
  let invoked = 0;
  registerUnauthorizedHandler(() => {
    invoked += 1;
  });

  await notifyUnauthorized();
  assert.equal(invoked, 1);

  registerUnauthorizedHandler(null);
});
