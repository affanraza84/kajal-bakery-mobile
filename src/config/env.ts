import { Platform } from 'react-native';

export type AppEnvironment = 'development' | 'staging' | 'production';

const DEFAULT_DEV_API_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

const DEFAULT_TIMEOUT_MS = 15_000;

function parseEnvironment(value: string | undefined): AppEnvironment {
  if (value === 'production' || value === 'staging' || value === 'development') {
    return value;
  }
  return __DEV__ ? 'development' : 'production';
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

/**
 * Environment-specific public client configuration.
 * Only EXPO_PUBLIC_* variables are read; secrets must never be placed here.
 */
export const env = {
  appEnv: parseEnvironment(process.env.EXPO_PUBLIC_ENV),
  apiBaseUrl: (process.env.EXPO_PUBLIC_API_URL?.trim() || DEFAULT_DEV_API_URL).replace(/\/+$/, ''),
  apiTimeoutMs: parsePositiveInt(process.env.EXPO_PUBLIC_API_TIMEOUT_MS, DEFAULT_TIMEOUT_MS),
  clerkPublishableKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() || '',
} as const;
