export type TokenGetter = (options?: { skipCache?: boolean }) => Promise<string | null>;
export type UnauthorizedHandler = () => Promise<void> | void;

let activeTokenGetter: TokenGetter | null = null;
let activeUnauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Registers the active authentication token provider (e.g. Clerk's `getToken`).
 * Keeps the HTTP client decoupled from the underlying auth SDK.
 */
export function registerTokenGetter(getter: TokenGetter | null): void {
  activeTokenGetter = getter;
}

export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  activeUnauthorizedHandler = handler;
}

export async function getAccessToken(options?: { skipCache?: boolean }): Promise<string | null> {
  if (!activeTokenGetter) {
    return null;
  }
  try {
    return await activeTokenGetter(options);
  } catch {
    return null;
  }
}

export async function notifyUnauthorized(): Promise<void> {
  if (!activeUnauthorizedHandler) {
    return;
  }
  try {
    await activeUnauthorizedHandler();
  } catch {
    // Ignore handler errors to preserve original 401 error propagation
  }
}
