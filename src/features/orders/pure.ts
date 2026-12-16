import type { PaymentStatus } from './types';

/**
 * Only orders where the customer has completed payment (including subsequent refund states)
 * should appear in the Orders tab. Unpaid/abandoned/failed checkout attempts are excluded.
 */
export function isPaidOrder(order: { paymentStatus: PaymentStatus }): boolean {
  return (
    order.paymentStatus === 'PAID' ||
    order.paymentStatus === 'REFUND_PENDING' ||
    order.paymentStatus === 'REFUNDED'
  );
}
