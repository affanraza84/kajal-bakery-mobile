import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { Radii, Shadows, Spacing, useAppTheme } from '@/theme';

export type CardVariant = 'elevated' | 'outlined' | 'filled';

export interface CardProps extends ViewProps {
  variant?: CardVariant;
}

export function Card({ variant = 'elevated', style, children, ...rest }: CardProps) {
  const { colors } = useAppTheme();

  const variantStyle =
    variant === 'elevated'
      ? [{ backgroundColor: colors.surface }, Shadows.sm]
      : variant === 'outlined'
        ? [{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]
        : [{ backgroundColor: colors.surfaceMuted }];

  return (
    <View style={[styles.base, variantStyle, style]} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radii.lg,
    padding: Spacing.lg,
  },
});
