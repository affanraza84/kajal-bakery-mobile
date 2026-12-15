import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card } from '@/components/ui';
import { Spacing, Typography, useAppTheme } from '@/theme';

export default function WelcomeScreen() {
  const { colors } = useAppTheme();

  return (
    <ScreenContainer scroll edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <Text style={[Typography.label, { color: colors.primary }]}>
          WELCOME TO
        </Text>
        <Text style={[Typography.display, { color: colors.text }]}>Kajal Bakery</Text>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          Sign in to sync your cart across web and mobile, save delivery addresses, and track your cake &amp; cookie orders.
        </Text>
      </View>

      <Card variant="elevated" style={styles.card}>
        <Button
          label="Sign In"
          fullWidth
          onPress={() => router.push('/(auth)/sign-in')}
        />
        <Button
          label="Create Account"
          variant="secondary"
          fullWidth
          onPress={() => router.push('/(auth)/sign-up')}
        />
        <Button
          label="Continue as Guest"
          variant="ghost"
          fullWidth
          onPress={() => router.replace('/(tabs)')}
        />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: Spacing.sm,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.lg,
  },
  card: {
    gap: Spacing.md,
  },
});
