import { router } from 'expo-router';
import React from 'react';

import { Card, EmptyState, LoadingState } from '@/components/ui';
import { useAuthStore } from '@/stores/authStore';

export interface AuthGuardNoticeProps {
  title?: string;
  description?: string;
}

/**
 * Displayed on protected screens when the user is not authenticated.
 * Shows a loading state while Clerk restores a persisted session.
 */
export function AuthGuardNotice({
  title = 'Sign in required',
  description = 'Please sign in to access your Kajal Bakery account.',
}: AuthGuardNoticeProps) {
  const status = useAuthStore((s) => s.status);

  if (status === 'loading') {
    return <LoadingState message="Checking session..." />;
  }

  return (
    <Card variant="outlined">
      <EmptyState
        title={title}
        description={description}
        actionLabel="Sign In or Create Account"
        onAction={() => router.push('/(auth)/welcome')}
      />
    </Card>
  );
}
