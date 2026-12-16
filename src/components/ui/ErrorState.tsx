import { SymbolView } from 'expo-symbols';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { IconSizes, Radii, Spacing, Typography, useAppTheme } from '@/theme';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  retryLabel = 'Try Again',
}: ErrorStateProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.iconWrap, { backgroundColor: colors.errorSoft }]}>
        <SymbolView
          name={{ ios: 'exclamationmark.triangle', android: 'error_outline', web: 'error_outline' }}
          tintColor={colors.error}
          size={IconSizes.lg}
        />
      </View>
      <Text style={[Typography.h3, styles.centered, { color: colors.text }]}>{title}</Text>
      <Text style={[Typography.body, styles.centered, { color: colors.textSecondary }]}>
        {message}
      </Text>
      {onRetry ? (
        <Button
          label={retryLabel}
          variant="outline"
          size="sm"
          style={styles.action}
          onPress={onRetry}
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
