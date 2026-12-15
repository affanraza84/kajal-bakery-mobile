import React from 'react';
import { Text } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card, EmptyState } from '@/components/ui';
import { useAuthStore } from '@/stores/authStore';
import { Typography, useAppTheme } from '@/theme';

export default function OrdersScreen() {
  const { colors } = useAppTheme();
  const status = useAuthStore((s) => s.status);

  return (
    <ScreenContainer scroll>
      <Text style={[Typography.h1, { color: colors.text }]}>Orders</Text>
      {status !== 'authenticated' ? (
        <AuthGuardNotice
          title="Sign in to track orders"
          description="View your past orders, payment status, and custom cake requests after signing in."
        />
      ) : (
        <Card variant="outlined">
          <EmptyState
            title="No orders yet"
            description="Order history (/api/v1/orders) will be connected in the orders phase."
          />
        </Card>
      )}
    </ScreenContainer>
  );
}
