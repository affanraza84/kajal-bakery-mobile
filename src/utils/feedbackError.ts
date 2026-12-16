export const NETWORK_ERROR_MESSAGE = 'Unable to connect. Please try again.';

interface NetworkErrorLike {
  name?: string;
  message?: string;
  isNetworkError?: boolean;
  isTimeout?: boolean;
}

export function getFeedbackErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.'
): string {
  if (error && typeof error === 'object') {
    const err = error as NetworkErrorLike;
    if (err.isNetworkError || err.isTimeout) {
      return NETWORK_ERROR_MESSAGE;
    }
    if (
      err.name === 'AbortError' ||
      (typeof err.message === 'string' &&
        /ConnectException|Network request failed|Failed to connect|ECONNREFUSED|fetch failed/i.test(
          err.message
        ))
    ) {
      return NETWORK_ERROR_MESSAGE;
    }
    if (typeof err.message === 'string' && err.message.trim().length > 0) {
      return err.message;
    }
  }

  return fallback;
}
