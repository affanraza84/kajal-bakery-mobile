import { Platform } from 'react-native';

import { resolveMobileEnv, type AppEnvironment } from './envPure';

export type { AppEnvironment };

const DEFAULT_DEV_API_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

/**
 * Environment-specific public client configuration.
 * Only EXPO_PUBLIC_* variables are read; secrets must never be placed here.
 */
export const env = resolveMobileEnv(
  {
    EXPO_PUBLIC_ENV: process.env.EXPO_PUBLIC_ENV,
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
    EXPO_PUBLIC_API_TIMEOUT_MS: process.env.EXPO_PUBLIC_API_TIMEOUT_MS,
    EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY,
  },
  {
    isDev: __DEV__,
    defaultDevUrl: DEFAULT_DEV_API_URL,
  }
);
