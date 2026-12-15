import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing, Typography, useAppTheme } from '@/theme';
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
      <Text style={[Typography.h3, styles.centered, { color: colors.error }]}>{title}</Text>
      <Text style={[Typography.body, styles.centered, { color: colors.textSecondary }]}>
        {message}
      </Text>
      {onRetry ? (
        <Button label={retryLabel} variant="outline" size="sm" onPress={onRetry} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
    gap: Spacing.md,
  },
  centered: {
    textAlign: 'center',
  },
});
