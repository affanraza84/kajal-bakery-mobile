export type AppEnvironment = 'development' | 'staging' | 'production';

export interface MobileEnvInput {
  EXPO_PUBLIC_ENV?: string;
  EXPO_PUBLIC_API_URL?: string;
  EXPO_PUBLIC_API_TIMEOUT_MS?: string;
  EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?: string;
}

export interface ResolvedMobileEnv {
  appEnv: AppEnvironment;
  apiBaseUrl: string;
  apiTimeoutMs: number;
  clerkPublishableKey: string;
  configError: string | null;
}

const DEFAULT_TIMEOUT_MS = 15_000;

export function parseAppEnvironment(
  value: string | undefined,
  isDev = false
): AppEnvironment {
  if (value === 'production' || value === 'staging' || value === 'development') {
    return value;
  }
  return isDev ? 'development' : 'production';
}

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function validateApiUrl(
  rawUrl: string | undefined,
  appEnv: AppEnvironment,
  defaultDevUrl: string
): { url: string; error: string | null } {
  const trimmed = rawUrl?.trim() || '';

  if (appEnv === 'development') {
    return {
      url: (trimmed || defaultDevUrl).replace(/\/+$/, ''),
      error: null,
    };
  }

  if (!trimmed) {
    return {
      url: '',
      error: `EXPO_PUBLIC_API_URL is required for ${appEnv} builds.`,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return {
      url: '',
      error: `EXPO_PUBLIC_API_URL must be a valid URL in ${appEnv} builds.`,
    };
  }

  if (parsed.protocol !== 'https:') {
    return {
      url: '',
      error: `EXPO_PUBLIC_API_URL must use https:// in ${appEnv} builds.`,
    };
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '10.0.2.2' ||
    host.endsWith('.example.com') ||
    host === 'example.com'
  ) {
    return {
      url: '',
      error: `EXPO_PUBLIC_API_URL cannot use placeholder or local host "${host}" in ${appEnv} builds.`,
    };
  }

  return {
    url: trimmed.replace(/\/+$/, ''),
    error: null,
  };
}

function validateClerkKey(
  rawKey: string | undefined,
  appEnv: AppEnvironment
): { key: string; error: string | null } {
  const key = rawKey?.trim() || '';

  if (!key) {
    return {
      key: '',
      error: `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is not configured for ${appEnv}.`,
    };
  }

  if (key.startsWith('sk_')) {
    return {
      key: '',
      error: 'Security error: secret key (sk_*) must never be used in EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY.',
    };
  }

  if (appEnv === 'staging' && key.startsWith('pk_live_')) {
    return {
      key: '',
      error: 'Staging builds must use a Clerk test publishable key (pk_test_*), not pk_live_*.',
    };
  }

  return { key, error: null };
}

export function resolveMobileEnv(
  rawEnv: MobileEnvInput,
  options: { isDev?: boolean; defaultDevUrl: string }
): ResolvedMobileEnv {
  const appEnv = parseAppEnvironment(rawEnv.EXPO_PUBLIC_ENV, options.isDev);
  const apiCheck = validateApiUrl(rawEnv.EXPO_PUBLIC_API_URL, appEnv, options.defaultDevUrl);
  const clerkCheck = validateClerkKey(rawEnv.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY, appEnv);

  return {
    appEnv,
    apiBaseUrl: apiCheck.url,
    apiTimeoutMs: parsePositiveInt(rawEnv.EXPO_PUBLIC_API_TIMEOUT_MS, DEFAULT_TIMEOUT_MS),
    clerkPublishableKey: clerkCheck.key,
    configError: apiCheck.error || clerkCheck.error,
  };
}
