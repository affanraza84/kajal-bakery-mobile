import type { ApiErrorCode } from '@/types/api';

export class ApiClientError extends Error {
  public readonly code: ApiErrorCode | string;
  public readonly status: number;
  public readonly fields?: Record<string, string[]>;
  public readonly isNetworkError: boolean;
  public readonly isTimeout: boolean;

  constructor(params: {
    code: ApiErrorCode | string;
    message: string;
    status: number;
    fields?: Record<string, string[]>;
    isNetworkError?: boolean;
    isTimeout?: boolean;
  }) {
    super(params.message);
    this.name = 'ApiClientError';
    this.code = params.code;
    this.status = params.status;
    this.fields = params.fields;
    this.isNetworkError = Boolean(params.isNetworkError);
    this.isTimeout = Boolean(params.isTimeout);
  }
}

export function normalizeApiError(error: unknown): ApiClientError {
  if (error instanceof ApiClientError) {
    return error;
  }

  if (error instanceof Error && error.name === 'AbortError') {
    return new ApiClientError({
      code: 'TIMEOUT_ERROR',
      message: 'Request timed out. Please check your connection and try again.',
      status: 408,
      isTimeout: true,
    });
  }

  if (
    error instanceof TypeError ||
    (error instanceof Error &&
      /ConnectException|Network request failed|Failed to connect|ECONNREFUSED|fetch failed/i.test(
        error.message
      ))
  ) {
    return new ApiClientError({
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the server. Please check your connection and try again.',
      status: 0,
      isNetworkError: true,
    });
  }

  if (error instanceof Error) {
    return new ApiClientError({
      code: 'UNKNOWN_ERROR',
      message: error.message || 'An unexpected error occurred.',
      status: 0,
    });
  }

  return new ApiClientError({
    code: 'UNKNOWN_ERROR',
    message: 'An unexpected error occurred.',
    status: 0,
  });
}
