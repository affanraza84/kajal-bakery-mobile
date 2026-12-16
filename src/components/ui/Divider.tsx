import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Spacing, useAppTheme } from '@/theme';

export interface DividerProps {
  spacing?: 'none' | 'sm' | 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}

export function Divider({ spacing = 'none', style }: DividerProps) {
  const { colors } = useAppTheme();
  const verticalMargin =
    spacing === 'none' ? 0 : spacing === 'sm' ? Spacing.xs : spacing === 'md' ? Spacing.sm : Spacing.md;

  return (
    <View
      style={[
        styles.line,
        { backgroundColor: colors.border, marginVertical: verticalMargin },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  line: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
  },
});
