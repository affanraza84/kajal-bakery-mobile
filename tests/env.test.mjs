import test from 'node:test';
import assert from 'node:assert/strict';

import { resolveMobileEnv } from '../src/config/envPure.ts';

test('resolveMobileEnv allows local fallback in development', () => {
  const env = resolveMobileEnv(
    {
      EXPO_PUBLIC_ENV: 'development',
      EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_demo',
    },
    { isDev: true, defaultDevUrl: 'http://10.0.2.2:3000' }
  );

  assert.equal(env.appEnv, 'development');
  assert.equal(env.apiBaseUrl, 'http://10.0.2.2:3000');
  assert.equal(env.configError, null);
});

test('resolveMobileEnv rejects missing, placeholder, or non-https API URLs in staging', () => {
  const missingUrl = resolveMobileEnv(
    {
      EXPO_PUBLIC_ENV: 'staging',
      EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_demo',
    },
    { isDev: false, defaultDevUrl: 'http://10.0.2.2:3000' }
  );
  assert.match(missingUrl.configError ?? '', /EXPO_PUBLIC_API_URL is required/);

  const placeholderUrl = resolveMobileEnv(
    {
      EXPO_PUBLIC_ENV: 'staging',
      EXPO_PUBLIC_API_URL: 'https://staging-kajal-products.example.com',
      EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_demo',
    },
    { isDev: false, defaultDevUrl: 'http://10.0.2.2:3000' }
  );
  assert.match(placeholderUrl.configError ?? '', /placeholder or local host/);

  const httpUrl = resolveMobileEnv(
    {
      EXPO_PUBLIC_ENV: 'staging',
      EXPO_PUBLIC_API_URL: 'http://staging.kajalbakery.in',
      EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_demo',
    },
    { isDev: false, defaultDevUrl: 'http://10.0.2.2:3000' }
  );
  assert.match(httpUrl.configError ?? '', /https:\/\//);
});

test('resolveMobileEnv rejects secret keys and live Clerk keys in staging', () => {
  const secretKey = resolveMobileEnv(
    {
      EXPO_PUBLIC_ENV: 'staging',
      EXPO_PUBLIC_API_URL: 'https://kajal-products-new-git-staging.vercel.app',
      EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: 'sk_test_leak',
    },
    { isDev: false, defaultDevUrl: 'http://10.0.2.2:3000' }
  );
  assert.match(secretKey.configError ?? '', /secret key/);

  const liveKey = resolveMobileEnv(
    {
      EXPO_PUBLIC_ENV: 'staging',
      EXPO_PUBLIC_API_URL: 'https://kajal-products-new-git-staging.vercel.app',
      EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_live_prod',
    },
    { isDev: false, defaultDevUrl: 'http://10.0.2.2:3000' }
  );
  assert.match(liveKey.configError ?? '', /pk_test_\*/);

  const valid = resolveMobileEnv(
    {
      EXPO_PUBLIC_ENV: 'staging',
      EXPO_PUBLIC_API_URL: 'https://kajal-products-new-git-staging.vercel.app/',
      EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: 'pk_test_valid',
    },
    { isDev: false, defaultDevUrl: 'http://10.0.2.2:3000' }
  );
  assert.equal(valid.configError, null);
  assert.equal(valid.apiBaseUrl, 'https://kajal-products-new-git-staging.vercel.app');
});
