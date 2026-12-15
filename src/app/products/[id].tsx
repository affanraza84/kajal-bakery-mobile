import { useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card, EmptyState } from '@/components/ui';
import { Typography, useAppTheme } from '@/theme';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();

  return (
    <ScreenContainer scroll edges={['bottom']}>
      <Text style={[Typography.h2, { color: colors.text }]}>Product #{id}</Text>
      <Card variant="outlined">
        <EmptyState
          title="Product Detail Shell"
          description="Detailed product view (/api/v1/products/[id]) will be wired in the catalog phase."
        />
      </Card>
    </ScreenContainer>
  );
}
