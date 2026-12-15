import { env } from '@/config/env';
import { isValidProduct, resolveImageUrlWithBase, sortProducts } from './pure';

export { isValidProduct, sortProducts };

/**
 * Resolves a product image URL for mobile rendering using `env.apiBaseUrl`.
 */
export function resolveMobileImageUrl(rawUrl?: string, imagePath?: string): string | null {
  return resolveImageUrlWithBase(env.apiBaseUrl, rawUrl, imagePath);
}
