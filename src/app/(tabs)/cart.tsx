import React from 'react';
import { Text } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card, EmptyState } from '@/components/ui';
import { useAuthStore } from '@/stores/authStore';
import { Typography, useAppTheme } from '@/theme';

export default function CartScreen() {
  const { colors } = useAppTheme();
  const status = useAuthStore((s) => s.status);

  return (
    <ScreenContainer scroll>
      <Text style={[Typography.h1, { color: colors.text }]}>Cart</Text>
      {status !== 'authenticated' ? (
        <AuthGuardNotice
          title="Sign in to view your cart"
          description="Your cart syncs across devices once you sign in with your Kajal Bakery account."
        />
      ) : (
        <Card variant="outlined">
          <EmptyState
            title="Your cart is empty"
            description="Server-synced cart (/api/v1/cart) will be connected in the cart phase."
          />
        </Card>
      )}
    </ScreenContainer>
  );
}
