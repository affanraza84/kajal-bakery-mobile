import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card } from '@/components/ui';
import { Spacing, Typography, useAppTheme } from '@/theme';

export default function SignUpScreen() {
  const { colors } = useAppTheme();

  return (
    <ScreenContainer scroll edges={['bottom']}>
      <Card variant="outlined" style={styles.card}>
        <Text style={[Typography.h2, { color: colors.text }]}>Create Account</Text>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          Clerk sign-up flow will be connected in Phase 3.
        </Text>
        <Button
          label="Already have an account? Sign In"
          variant="outline"
          onPress={() => router.replace('/(auth)/sign-in')}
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
