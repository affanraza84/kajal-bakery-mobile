import React from 'react';

import { Badge, type BadgeTone } from '@/components/ui';

export interface OrderStatusBadgeProps {
  label: string;
  tone: Exclude<BadgeTone, 'primary'>;
}

export function OrderStatusBadge({ label, tone }: OrderStatusBadgeProps) {
  return <Badge label={label.replace(/_/g, ' ')} tone={tone} size="md" />;
}

export function getPaymentTone(status: string): OrderStatusBadgeProps['tone'] {
  if (status === 'PAID') return 'success';
  if (status === 'FAILED') return 'error';
  if (status === 'PAYMENT_INITIATED' || status === 'REFUND_PENDING') return 'warning';
  return 'neutral';
}

export function getOrderTone(status: string): OrderStatusBadgeProps['tone'] {
  if (status === 'DELIVERED') return 'success';
  if (status === 'CANCELLED') return 'error';
  if (status === 'PROCESSING' || status === 'READY' || status === 'OUT_FOR_DELIVERY') {
    return 'warning';
  }
  return 'neutral';
}
