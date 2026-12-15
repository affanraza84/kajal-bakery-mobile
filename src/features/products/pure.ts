import type { Product, ProductSortOption } from './types';

export function resolveImageUrlWithBase(
  apiBaseUrl: string,
  rawUrl?: string,
  imagePath?: string
): string | null {
  const candidate = (rawUrl || imagePath || '').trim();
  if (!candidate) return null;

  const base = apiBaseUrl.replace(/\/+$/, '');

  if (candidate.startsWith('http://') || candidate.startsWith('https://')) {
    try {
      const parsed = new URL(candidate);
      if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        return `${base}${parsed.pathname}${parsed.search}`;
      }
      return candidate;
    } catch {
      return null;
    }
  }

  const normalizedPath = candidate.startsWith('/') ? candidate : `/${candidate}`;
  return `${base}${normalizedPath}`;
}

export function isValidProduct(item: unknown): item is Product {
  if (!item || typeof item !== 'object') return false;
  const p = item as Partial<Product>;
  return (
    typeof p.id === 'string' &&
    p.id.length > 0 &&
    typeof p.name === 'string' &&
    p.name.length > 0 &&
    typeof p.priceInPaise === 'number' &&
    Number.isFinite(p.priceInPaise) &&
    (p.category === 'cake' || p.category === 'cookie')
  );
}

/**
 * Client-side sorting of fetched products (backend `/api/v1/products` does not yet support a `sort` query param).
 */
export function sortProducts(products: Product[], sort: ProductSortOption): Product[] {
  if (sort === 'default') return products;
  const copy = [...products];
  if (sort === 'price_asc') {
    return copy.sort((a, b) => a.priceInPaise - b.priceInPaise);
  }
  if (sort === 'price_desc') {
    return copy.sort((a, b) => b.priceInPaise - a.priceInPaise);
  }
  if (sort === 'newest') {
    return copy.sort((a, b) => {
      const timeA = a.createdAt ? Date.parse(a.createdAt) : 0;
      const timeB = b.createdAt ? Date.parse(b.createdAt) : 0;
      return timeB - timeA;
    });
  }
  return copy;
}
