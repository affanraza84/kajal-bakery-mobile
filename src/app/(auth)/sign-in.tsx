import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card } from '@/components/ui';
import { Spacing, Typography, useAppTheme } from '@/theme';

export default function SignInScreen() {
  const { colors } = useAppTheme();

  return (
    <ScreenContainer scroll edges={['bottom']}>
      <Card variant="outlined" style={styles.card}>
        <Text style={[Typography.h2, { color: colors.text }]}>Welcome back</Text>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          Clerk authentication will be connected in Phase 3.
        </Text>
        <Button
          label="Create an Account"
          variant="outline"
          onPress={() => router.replace('/(auth)/sign-up')}
        />
        <Button label="Back to Home" variant="ghost" onPress={() => router.back()} />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
  },
});
