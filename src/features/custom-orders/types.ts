import type { PaginationMeta } from '@/types/api';

export type CustomOrderStatus =
  | 'SUBMITTED'
  | 'REVIEWED'
  | 'QUOTED'
  | 'CONFIRMED'
  | 'CANCELLED';

export interface CustomOrder {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  cakeType: string;
  occasion: string;
  requestedSize: string;
  flavor: string;
  designDescription: string;
  referenceImageUrls: string[];
  messageOnCake: string;
  deliveryDate: string;
  status: CustomOrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomOrderInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  cakeType: string;
  occasion: string;
  requestedSize: string;
  flavor: string;
  designDescription?: string;
  referenceImageUrls: string[];
  messageOnCake?: string;
  deliveryDate: string;
}

export interface PaginatedCustomOrdersResponse {
  customOrders: CustomOrder[];
  pagination: PaginationMeta;
}
