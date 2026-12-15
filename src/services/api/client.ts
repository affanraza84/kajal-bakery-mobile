import { env } from '@/config/env';
import { getAccessToken, notifyUnauthorized } from '@/services/auth/tokenProvider';
import type { ApiEnvelope } from '@/types/api';
import { ApiClientError, normalizeApiError } from './errors';

export type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

export interface RequestOptions {
  params?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  timeoutMs?: number;
  requiresAuth?: boolean;
  signal?: AbortSignal;
}

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined | null>
): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${env.apiBaseUrl}${normalizedPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

async function request<T>(
  method: HttpMethod,
  path: string,
  body?: unknown,
  options: RequestOptions = {},
  hasRetriedAuth = false
): Promise<T> {
  const {
    params,
    headers = {},
    timeoutMs = env.apiTimeoutMs,
    requiresAuth = false,
    signal,
  } = options;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      controller.abort();
    } else {
      signal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  try {
    const requestHeaders: Record<string, string> = {
      Accept: 'application/json',
      ...headers,
    };

    if (body !== undefined) {
      requestHeaders['Content-Type'] = 'application/json';
    }

    const token = await getAccessToken({ skipCache: hasRetriedAuth });
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    } else if (requiresAuth) {
      throw new ApiClientError({
        code: 'UNAUTHORIZED',
        message: 'Authentication required. Please sign in to continue.',
        status: 401,
      });
    }

    const response = await fetch(buildUrl(path, params), {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (response.status === 401 && token) {
      if (!hasRetriedAuth) {
        const refreshed = await getAccessToken({ skipCache: true });
        if (refreshed && refreshed !== token) {
          return request<T>(method, path, body, options, true);
        }
      }
      await notifyUnauthorized();
    }

    const rawText = await response.text();
    let parsed: ApiEnvelope<T> | null = null;

    if (rawText) {
      try {
        parsed = JSON.parse(rawText) as ApiEnvelope<T>;
      } catch {
        parsed = null;
      }
    }

    if (!response.ok) {
      if (parsed && parsed.success === false && parsed.error) {
        throw new ApiClientError({
          code: parsed.error.code,
          message: parsed.error.message,
          status: response.status,
          fields: parsed.error.fields,
        });
      }
      throw new ApiClientError({
        code: response.status === 401 ? 'UNAUTHORIZED' : 'INTERNAL_ERROR',
        message: `Request failed with status ${response.status}`,
        status: response.status,
      });
    }

    if (parsed && 'success' in parsed) {
      if (parsed.success === false) {
        throw new ApiClientError({
          code: parsed.error.code,
          message: parsed.error.message,
          status: response.status,
          fields: parsed.error.fields,
        });
      }
      return parsed.data;
    }

    return parsed as T;
  } catch (error) {
    throw normalizeApiError(error);
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

export const apiClient = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>('GET', path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', path, body, options),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PATCH', path, body, options),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PUT', path, body, options),
  delete: <T>(path: string, options?: RequestOptions) =>
    request<T>('DELETE', path, undefined, options),
};
