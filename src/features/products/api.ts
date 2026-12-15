import { apiClient, ApiClientError } from '@/services/api';
import type {
  CategorySummary,
  PaginatedProductsResponse,
  Product,
  ProductQueryParams,
} from './types';
import { isValidProduct } from './utils';

export async function fetchProducts(
  params: ProductQueryParams = {},
  signal?: AbortSignal
): Promise<PaginatedProductsResponse> {
  const data = await apiClient.get<PaginatedProductsResponse>('/api/v1/products', {
    params: {
      category: params.category,
      featured: params.featured !== undefined ? String(params.featured) : undefined,
      search: params.search?.trim() || undefined,
      page: params.page ?? 1,
      limit: params.limit ?? 20,
    },
    signal,
  });

  if (!data || !Array.isArray(data.products) || !data.pagination) {
    throw new ApiClientError({
      code: 'INTERNAL_ERROR',
      message: 'Invalid product list response from server.',
      status: 500,
    });
  }

  return {
    ...data,
    products: data.products.filter(isValidProduct),
  };
}

export async function fetchProductById(
  id: string,
  signal?: AbortSignal
): Promise<Product> {
  const data = await apiClient.get<{ product: Product }>(
    `/api/v1/products/${encodeURIComponent(id)}`,
    { signal }
  );

  if (!data || !isValidProduct(data.product)) {
    throw new ApiClientError({
      code: 'INTERNAL_ERROR',
      message: 'Invalid product detail response from server.',
      status: 500,
    });
  }

  return data.product;
}

export async function fetchCategories(signal?: AbortSignal): Promise<CategorySummary[]> {
  const data = await apiClient.get<{ categories: CategorySummary[] }>(
    '/api/v1/categories',
    { signal }
  );

  if (!data || !Array.isArray(data.categories)) {
    throw new ApiClientError({
      code: 'INTERNAL_ERROR',
      message: 'Invalid categories response from server.',
      status: 500,
    });
  }

  return data.categories;
}
