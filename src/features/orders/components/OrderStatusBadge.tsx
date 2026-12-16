import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Radii, Spacing, Typography, useAppTheme } from '@/theme';

export interface OrderStatusBadgeProps {
  label: string;
  tone: 'success' | 'warning' | 'error' | 'neutral';
}

export function OrderStatusBadge({ label, tone }: OrderStatusBadgeProps) {
  const { colors } = useAppTheme();

  const palette =
    tone === 'success'
      ? { bg: colors.successSoft, text: colors.success }
      : tone === 'warning'
        ? { bg: colors.warningSoft, text: colors.warning }
        : tone === 'error'
          ? { bg: colors.errorSoft, text: colors.error }
          : { bg: colors.surfaceMuted, text: colors.textSecondary };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[Typography.label, { color: palette.text, fontSize: 11 }]}>
        {label.replace(/_/g, ' ')}
      </Text>
    </View>
  );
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

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radii.full,
  },
});
