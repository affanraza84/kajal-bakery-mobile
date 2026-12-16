import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppHeader, Button, Card, PrimaryButton, SecondaryButton } from '@/components/ui';
import { Spacing } from '@/theme';

export default function WelcomeScreen() {
  return (
    <ScreenContainer scroll edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <AppHeader
          eyebrow="WELCOME TO"
          title="Kajal Bakery"
          large
          subtitle="Sign in to sync your cart across web and mobile, save delivery addresses, and track your cake & cookie orders."
        />
      </View>

      <Card variant="elevated" style={styles.card}>
        <PrimaryButton
          label="Sign In"
          fullWidth
          onPress={() => router.push('/(auth)/sign-in')}
        />
        <SecondaryButton
          label="Create Account"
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
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.lg,
  },
  card: {
    gap: Spacing.md,
  },
});
