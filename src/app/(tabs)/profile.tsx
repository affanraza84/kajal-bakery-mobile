import { useAuth, useUser } from '@clerk/expo';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, LoadingState } from '@/components/ui';
import { queryClient } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { Spacing, Typography, useAppTheme } from '@/theme';

export default function ProfileScreen() {
  const { colors } = useAppTheme();
  const status = useAuthStore((s) => s.status);
  const { signOut } = useAuth();
  const { user, isLoaded } = useUser();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      queryClient.clear();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <ScreenContainer scroll>
      <Text style={[Typography.h1, { color: colors.text }]}>Profile</Text>

      {status === 'loading' || (status === 'authenticated' && !isLoaded) ? (
        <LoadingState message="Restoring session..." />
      ) : status !== 'authenticated' ? (
        <AuthGuardNotice
          title="Sign in to manage profile"
          description="Manage your saved delivery addresses and contact details once signed in."
        />
      ) : (
        <Card variant="elevated" style={styles.card}>
          <View style={styles.row}>
            <Text style={[Typography.label, { color: colors.textMuted }]}>NAME</Text>
            <Text style={[Typography.bodyMedium, { color: colors.text }]}>
              {user?.fullName || 'Kajal Bakery Customer'}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[Typography.label, { color: colors.textMuted }]}>EMAIL</Text>
            <Text style={[Typography.body, { color: colors.textSecondary }]}>
              {user?.primaryEmailAddress?.emailAddress || '—'}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[Typography.label, { color: colors.textMuted }]}>USER ID</Text>
            <Text style={[Typography.mono, { color: colors.textMuted }]}>
              {user?.id || '—'}
            </Text>
          </View>

          <Button
            label="Manage Delivery Addresses"
            variant="secondary"
            fullWidth
            onPress={() => router.push('/profile/addresses')}
          />

          <Button
            label="Sign Out"
            variant="danger"
            loading={signingOut}
            fullWidth
            onPress={handleSignOut}
          />
        </Card>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.md,
  },
  row: {
    gap: 2,
  },
});
