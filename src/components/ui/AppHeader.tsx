import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Spacing, Typography, useAppTheme } from '@/theme';

export interface AppHeaderProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  large?: boolean;
  rightAction?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function AppHeader({
  title,
  subtitle,
  eyebrow,
  large = false,
  rightAction,
  style,
}: AppHeaderProps) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, style]}>
      <View style={styles.topRow}>
        <View style={styles.textBlock}>
          {eyebrow ? (
            <Text style={[Typography.label, { color: colors.primary }]}>{eyebrow}</Text>
          ) : null}
          <Text style={[large ? Typography.display : Typography.h1, { color: colors.text }]}>
            {title}
          </Text>
        </View>
        {rightAction ? <View style={styles.rightAction}>{rightAction}</View> : null}
      </View>
      {subtitle ? (
        <Text style={[Typography.body, { color: colors.textSecondary }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  textBlock: {
    flex: 1,
    gap: 2,
  },
  rightAction: {
    flexShrink: 0,
  },
});
