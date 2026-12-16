import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radii, Spacing, Typography, useAppTheme } from '@/theme';

export type BadgeTone = 'primary' | 'success' | 'warning' | 'error' | 'neutral';
export type BadgeSize = 'sm' | 'md';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  size?: BadgeSize;
  style?: StyleProp<ViewStyle>;
}

export function Badge({
  label,
  tone = 'neutral',
  size = 'md',
  style,
}: BadgeProps) {
  const { colors } = useAppTheme();

  const palette: Record<BadgeTone, { bg: string; text: string }> = {
    primary: { bg: colors.accentSoft, text: colors.primary },
    success: { bg: colors.successSoft, text: colors.success },
    warning: { bg: colors.warningSoft, text: colors.warning },
    error: { bg: colors.errorSoft, text: colors.error },
    neutral: { bg: colors.surfaceMuted, text: colors.textSecondary },
  };

  const resolved = palette[tone];

  return (
    <View
      style={[
        styles.base,
        size === 'sm' ? styles.sm : styles.md,
        { backgroundColor: resolved.bg },
        style,
      ]}>
      <Text
        numberOfLines={1}
        style={[
          Typography.label,
          size === 'sm' ? styles.labelSm : styles.labelMd,
          { color: resolved.text },
        ]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radii.full,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sm: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  md: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 4,
  },
  labelSm: {
    fontSize: 10,
    lineHeight: 14,
  },
  labelMd: {
    fontSize: 11,
    lineHeight: 15,
  },
});
