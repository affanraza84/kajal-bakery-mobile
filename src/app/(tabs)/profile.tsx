import React from 'react';
import { Text } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card, EmptyState } from '@/components/ui';
import { useAuthStore } from '@/stores/authStore';
import { Typography, useAppTheme } from '@/theme';

export default function ProfileScreen() {
  const { colors } = useAppTheme();
  const status = useAuthStore((s) => s.status);

  return (
    <ScreenContainer scroll>
      <Text style={[Typography.h1, { color: colors.text }]}>Profile</Text>
      {status !== 'authenticated' ? (
        <AuthGuardNotice
          title="Sign in to manage profile"
          description="Manage your saved delivery addresses and contact details once signed in."
        />
      ) : (
        <Card variant="outlined">
          <EmptyState
            title="Account"
            description="Profile and address book (/api/v1/profile, /api/v1/addresses) will be connected in the profile phase."
          />
        </Card>
      )}
    </ScreenContainer>
  );
}
