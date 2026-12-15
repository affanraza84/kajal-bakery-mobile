export type TokenGetter = () => Promise<string | null>;

let activeTokenGetter: TokenGetter | null = null;

/**
 * Registers the active authentication token provider (e.g. Clerk's `getToken`).
 * Keeps the HTTP client decoupled from the underlying auth SDK.
 */
export function registerTokenGetter(getter: TokenGetter | null): void {
  activeTokenGetter = getter;
}

export async function getAccessToken(): Promise<string | null> {
  if (!activeTokenGetter) {
    return null;
  }
  try {
    return await activeTokenGetter();
  } catch {
    return null;
  }
}
