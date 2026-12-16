import type { PaginationMeta } from '@/types/api';

export type OrderStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'READY'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type PaymentStatus =
  | 'PENDING'
  | 'PAYMENT_INITIATED'
  | 'PAID'
  | 'FAILED'
  | 'REFUND_PENDING'
  | 'REFUNDED';

export interface OrderItem {
  productId: string;
  legacyId?: number;
  name: string;
  slug: string;
  quantity: number;
  unitPriceInPaise: number;
  lineTotalInPaise: number;
  image: string;
}

export interface OrderDeliveryAddress {
  addressId?: string;
  label?: string;
  recipientName?: string;
  phone?: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
  deliveryInstructions?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  items: OrderItem[];
  subtotalInPaise: number;
  deliveryFeeInPaise: number;
  discountInPaise: number;
  totalInPaise: number;
  totalAmountInRupees: number;
  currency: string;
  deliveryAddress?: OrderDeliveryAddress;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  platform: 'web' | 'android';
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedOrdersResponse {
  orders: Order[];
  pagination: PaginationMeta;
}
