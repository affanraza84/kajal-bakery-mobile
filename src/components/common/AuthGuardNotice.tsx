import React from 'react';
import { router } from 'expo-router';

import { Card, EmptyState } from '@/components/ui';

export interface AuthGuardNoticeProps {
  title?: string;
  description?: string;
}

/**
 * Displayed on protected screens when the user is not authenticated.
 * Routes to `/(auth)/sign-in` once Clerk authentication is wired in Phase 3.
 */
export function AuthGuardNotice({
  title = 'Sign in required',
  description = 'Please sign in to access your Kajal Bakery account.',
}: AuthGuardNoticeProps) {
  return (
    <Card variant="outlined">
      <EmptyState
        title={title}
        description={description}
        actionLabel="Go to Sign In"
        onAction={() => router.push('/(auth)/sign-in')}
      />
    </Card>
  );
}
