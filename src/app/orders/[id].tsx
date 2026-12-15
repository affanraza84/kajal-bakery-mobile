import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card, EmptyState } from '@/components/ui';
import { useAuthStore } from '@/stores/authStore';
import { Typography, useAppTheme } from '@/theme';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const status = useAuthStore((s) => s.status);

  return (
    <ScreenContainer scroll edges={['bottom']}>
      <Text style={[Typography.h2, { color: colors.text }]}>Order #{id}</Text>
      {status !== 'authenticated' ? (
        <AuthGuardNotice
          title="Sign in to view order"
          description="Order details are private to your account."
        />
      ) : (
        <Card variant="outlined">
          <EmptyState
            title="Order Detail Shell"
            description="Order tracking (/api/v1/orders/[id]) will be wired in the orders phase."
          />
        </Card>
      )}
    </ScreenContainer>
  );
}
