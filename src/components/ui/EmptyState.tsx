import { SymbolView, type SFSymbol } from 'expo-symbols';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconSizes, Radii, Spacing, Typography, useAppTheme } from '@/theme';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  iosIcon?: SFSymbol;
  androidIcon?: string;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  iosIcon = 'birthday.cake',
  androidIcon = 'cake',
}: EmptyStateProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: colors.accentSoft }]}>
        <SymbolView
          name={{ ios: iosIcon, android: androidIcon as never, web: androidIcon as never }}
          tintColor={colors.primary}
          size={IconSizes.lg}
        />
      </View>
      <Text style={[Typography.h3, styles.centered, { color: colors.text }]}>{title}</Text>
      {description ? (
        <Text style={[Typography.body, styles.centered, { color: colors.textSecondary }]}>
          {description}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          variant="primary"
          size="sm"
          style={styles.action}
          onPress={onAction}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  centered: {
    textAlign: 'center',
  },
  action: {
    marginTop: Spacing.xs,
  },
});
