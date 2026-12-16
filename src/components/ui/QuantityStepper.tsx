import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Radii, Spacing, Typography, useAppTheme } from '@/theme';

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onDecrement: () => void;
  onIncrement: () => void;
}

export function QuantityStepper({
  value,
  min = 0,
  max = 99,
  disabled = false,
  onDecrement,
  onIncrement,
}: QuantityStepperProps) {
  const { colors } = useAppTheme();
  const canDecrement = !disabled && value > min;
  const canIncrement = !disabled && value < max;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceMuted,
          borderColor: colors.border,
        },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        disabled={!canDecrement}
        hitSlop={6}
        onPress={onDecrement}
        style={({ pressed }) => [
          styles.stepButton,
          {
            backgroundColor: pressed && canDecrement ? colors.border : colors.surface,
            opacity: canDecrement ? 1 : 0.45,
          },
        ]}>
        <Text style={[Typography.h3, { color: colors.text }]}>−</Text>
      </Pressable>

      <Text style={[Typography.bodyMedium, styles.value, { color: colors.text }]}>
        {value}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        disabled={!canIncrement}
        hitSlop={6}
        onPress={onIncrement}
        style={({ pressed }) => [
          styles.stepButton,
          {
            backgroundColor: pressed && canIncrement ? colors.border : colors.surface,
            opacity: canIncrement ? 1 : 0.45,
          },
        ]}>
        <Text style={[Typography.h3, { color: colors.text }]}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: 3,
    gap: Spacing.xs,
  },
  stepButton: {
    width: 34,
    height: 34,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    minWidth: 28,
    textAlign: 'center',
    fontWeight: '600',
  },
});
