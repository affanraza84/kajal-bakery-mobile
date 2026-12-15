import React from 'react';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card, EmptyState } from '@/components/ui';
import { useAuthStore } from '@/stores/authStore';

export default function CheckoutScreen() {
  const status = useAuthStore((s) => s.status);

  return (
    <ScreenContainer scroll edges={['bottom']}>
      {status !== 'authenticated' ? (
        <AuthGuardNotice
          title="Sign in to checkout"
          description="Authentication is required to create an order and complete payment."
        />
      ) : (
        <Card variant="outlined">
          <EmptyState
            title="Checkout Shell"
            description="Server-quoted checkout and Razorpay native integration will be wired in the checkout phase."
          />
        </Card>
      )}
    </ScreenContainer>
  );
}
