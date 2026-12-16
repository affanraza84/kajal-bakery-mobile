import type { CartMutationItemInput } from '@/features/cart';

export type PaymentMethod = 'razorpay_online' | 'cod_unavailable';

export interface OrderQuoteItem {
  productId: string;
  legacyId?: number;
  name: string;
  slug: string;
  quantity: number;
  unitPriceInPaise: number;
  lineTotalInPaise: number;
  image: string;
}

export interface OrderQuote {
  items: OrderQuoteItem[];
  subtotalInPaise: number;
  deliveryFeeInPaise: number;
  discountInPaise: number;
  totalInPaise: number;
  currency: 'INR';
  deliveryAddress?: {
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
  };
}

export interface CreateOrderInput {
  items: CartMutationItemInput[];
  addressId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  idempotencyKey: string;
  platform: 'android';
}

export interface CreatedOrder {
  id: string;
  orderNumber: string;
  userId: string;
  items: OrderQuoteItem[];
  subtotalInPaise: number;
  deliveryFeeInPaise: number;
  discountInPaise: number;
  totalInPaise: number;
  totalAmountInRupees: number;
  currency: string;
  paymentStatus: string;
  orderStatus: string;
  platform: 'web' | 'android';
  createdAt: string;
}
