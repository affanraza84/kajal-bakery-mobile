import React from 'react';
import { Text } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card, EmptyState } from '@/components/ui';
import { Typography, useAppTheme } from '@/theme';

export default function ProductsScreen() {
  const { colors } = useAppTheme();

  return (
    <ScreenContainer scroll>
      <Text style={[Typography.h1, { color: colors.text }]}>Products</Text>
      <Card variant="outlined">
        <EmptyState
          title="Catalog Ready"
          description="Product catalog integration (/api/v1/products) will be connected in the catalog phase."
        />
      </Card>
    </ScreenContainer>
  );
}
