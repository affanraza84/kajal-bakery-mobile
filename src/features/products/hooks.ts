import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { fetchCategories, fetchProductById, fetchProducts } from './api';
import type { ProductQueryParams } from './types';

export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: ProductQueryParams) => [...productKeys.lists(), params] as const,
  infinite: (params: Omit<ProductQueryParams, 'page'>) =>
    [...productKeys.lists(), 'infinite', params] as const,
  details: () => [...productKeys.all, 'detail'] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
  categories: ['categories'] as const,
};

export function useProductsQuery(params: ProductQueryParams = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: ({ signal }) => fetchProducts(params, signal),
  });
}

export function useInfiniteProductsQuery(
  params: Omit<ProductQueryParams, 'page'> = {}
) {
  const limit = params.limit ?? 12;
  return useInfiniteQuery({
    queryKey: productKeys.infinite({ ...params, limit }),
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      fetchProducts({ ...params, page: pageParam, limit }, signal),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNextPage ? lastPage.pagination.page + 1 : undefined,
  });
}

export function useProductDetailQuery(id: string | undefined) {
  return useQuery({
    queryKey: productKeys.detail(id ?? ''),
    queryFn: ({ signal }) => fetchProductById(id!, signal),
    enabled: Boolean(id),
  });
}

export function useCategoriesQuery() {
  return useQuery({
    queryKey: productKeys.categories,
    queryFn: ({ signal }) => fetchCategories(signal),
    staleTime: 5 * 60_000,
  });
}
