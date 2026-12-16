import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui';
import { Spacing, Typography, useAppTheme } from '@/theme';
import { formatPaiseToInr } from '@/utils/formatCurrency';

export interface PriceBreakdownCardProps {
  subtotalInPaise: number;
  discountInPaise?: number;
  deliveryFeeInPaise?: number;
  totalInPaise?: number;
  isEstimated?: boolean;
}

export function PriceBreakdownCard({
  subtotalInPaise,
  discountInPaise = 0,
  deliveryFeeInPaise,
  totalInPaise,
  isEstimated = false,
}: PriceBreakdownCardProps) {
  const { colors } = useAppTheme();

  const resolvedTotal = totalInPaise ?? subtotalInPaise;

  return (
    <Card variant="outlined" style={styles.card}>
      <Text style={[Typography.label, { color: colors.textMuted }]}>
        {isEstimated ? 'ESTIMATED PRICE BREAKDOWN' : 'PRICE SUMMARY'}
      </Text>

      <View style={styles.row}>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>Subtotal</Text>
        <Text style={[Typography.bodyMedium, { color: colors.text }]}>
          {formatPaiseToInr(subtotalInPaise)}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>Discounts</Text>
        <Text
          style={[
            Typography.bodyMedium,
            { color: discountInPaise > 0 ? colors.success : colors.text },
          ]}>
          {discountInPaise > 0 ? `-${formatPaiseToInr(discountInPaise)}` : '₹0'}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          Delivery Charges
        </Text>
        <Text
          style={[
            Typography.bodyMedium,
            { color: deliveryFeeInPaise === 0 ? colors.success : colors.text },
          ]}>
          {deliveryFeeInPaise === undefined
            ? 'Calculated at checkout'
            : deliveryFeeInPaise === 0
              ? 'FREE'
              : formatPaiseToInr(deliveryFeeInPaise)}
        </Text>
      </View>

      <View style={styles.row}>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          Applicable Taxes
        </Text>
        <Text style={[Typography.caption, { color: colors.textMuted }]}>Included</Text>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.row}>
        <Text style={[Typography.h3, { color: colors.text }]}>
          {isEstimated ? 'Estimated Total' : 'Total'}
        </Text>
        <Text style={[Typography.h2, { color: colors.primary }]}>
          {formatPaiseToInr(resolvedTotal)}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: Spacing.xs,
  },
});
