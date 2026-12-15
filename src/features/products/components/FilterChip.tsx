import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Radii, Spacing, Typography, useAppTheme } from '@/theme';

export interface FilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

export const FilterChip = React.memo(function FilterChip({
  label,
  selected,
  onPress,
}: FilterChipProps) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.85 : 1,
        },
      ]}>
      <Text
        style={[
          Typography.caption,
          styles.label,
          { color: selected ? colors.primaryText : colors.text },
        ]}>
        {label}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '600',
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});
