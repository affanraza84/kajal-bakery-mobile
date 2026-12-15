import { Platform } from 'react-native';

export type AppEnvironment = 'development' | 'staging' | 'production';

const DEFAULT_DEV_API_URL =
  Platform.OS === 'android' ? 'http://10.0.2.2:3000' : 'http://localhost:3000';

function parseEnvironment(value: string | undefined): AppEnvironment {
  if (value === 'production' || value === 'staging' || value === 'development') {
    return value;
  }
  return __DEV__ ? 'development' : 'production';
}

/**
 * Environment-specific public configuration for the Kajal Bakery mobile app.
 */
export const env = {
  appEnv: parseEnvironment(process.env.EXPO_PUBLIC_ENV),
  apiBaseUrl: process.env.EXPO_PUBLIC_API_URL?.trim() || DEFAULT_DEV_API_URL,
} as const;
