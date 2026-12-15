import { isClerkAPIResponseError } from '@clerk/expo';

export function formatClerkError(err: unknown, fallback = 'Authentication failed. Please try again.'): string {
  if (!err) return fallback;

  if (isClerkAPIResponseError(err)) {
    const first = err.errors?.[0];
    return first?.longMessage || first?.message || fallback;
  }

  if (typeof err === 'object' && err !== null) {
    const maybe = err as { longMessage?: unknown; message?: unknown; errors?: { longMessage?: string; message?: string }[] };
    if (Array.isArray(maybe.errors) && maybe.errors.length > 0) {
      return maybe.errors[0]?.longMessage || maybe.errors[0]?.message || fallback;
    }
    if (typeof maybe.longMessage === 'string' && maybe.longMessage.trim()) {
      return maybe.longMessage;
    }
    if (typeof maybe.message === 'string' && maybe.message.trim()) {
      return maybe.message;
    }
  }

  return fallback;
}
