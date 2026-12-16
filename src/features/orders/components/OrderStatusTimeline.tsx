import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing, Typography, useAppTheme } from '@/theme';
import type { OrderStatus } from '../types';

const TIMELINE_STEPS: { status: OrderStatus; label: string }[] = [
  { status: 'PENDING', label: 'Order Placed' },
  { status: 'PROCESSING', label: 'Preparing & Baking' },
  { status: 'READY', label: 'Ready for Dispatch' },
  { status: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { status: 'DELIVERED', label: 'Delivered' },
];

export function OrderStatusTimeline({ currentStatus }: { currentStatus: OrderStatus }) {
  const { colors } = useAppTheme();

  if (currentStatus === 'CANCELLED') {
    return (
      <View style={styles.cancelledBox}>
        <Text style={[Typography.bodyMedium, { color: colors.error }]}>
          Order Cancelled
        </Text>
        <Text style={[Typography.caption, { color: colors.textSecondary }]}>
          Contact support if you have questions about your refund or order.
        </Text>
      </View>
    );
  }

  const currentIndex = TIMELINE_STEPS.findIndex((s) => s.status === currentStatus);

  return (
    <View style={styles.list}>
      {TIMELINE_STEPS.map((step, index) => {
        const isCompleted = index <= currentIndex;
        const isCurrent = index === currentIndex;

        return (
          <View key={step.status} style={styles.stepRow}>
            <View style={styles.indicatorCol}>
              <View
                style={[
                  styles.dot,
                  {
                    backgroundColor: isCompleted ? colors.primary : colors.border,
                    borderColor: isCurrent ? colors.accent : 'transparent',
                    borderWidth: isCurrent ? 3 : 0,
                  },
                ]}
              />
              {index < TIMELINE_STEPS.length - 1 ? (
                <View
                  style={[
                    styles.line,
                    {
                      backgroundColor:
                        index < currentIndex ? colors.primary : colors.border,
                    },
                  ]}
                />
              ) : null}
            </View>
            <Text
              style={[
                isCurrent ? Typography.bodyMedium : Typography.body,
                styles.stepLabel,
                { color: isCompleted ? colors.text : colors.textMuted },
              ]}>
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingTop: Spacing.xs,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  indicatorCol: {
    alignItems: 'center',
    width: 18,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  line: {
    width: 2,
    height: 22,
    marginVertical: 2,
  },
  stepLabel: {
    paddingBottom: Spacing.md,
  },
  cancelledBox: {
    gap: 4,
  },
});
