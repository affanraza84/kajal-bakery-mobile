import type { PaginationMeta } from '@/types/api';

export type ProductCategory = 'cake' | 'cookie';

export type ProductSortOption = 'default' | 'price_asc' | 'price_desc' | 'newest';

export interface Product {
  id: string;
  legacyId?: number;
  name: string;
  slug: string;
  description: string;
  priceInPaise: number;
  priceInRupees: number;
  category: ProductCategory;
  ingredients: string[];
  images: string[];
  imagePaths: string[];
  isFeatured: boolean;
  isAvailable: boolean;
  stock: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategorySummary {
  slug: ProductCategory;
  name: string;
  count: number;
}

export interface ProductQueryParams {
  category?: ProductCategory;
  featured?: boolean;
  search?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedProductsResponse {
  products: Product[];
  pagination: PaginationMeta;
  source: 'mongodb' | 'static-fallback';
}
