import React from 'react';
import { Text } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card, EmptyState } from '@/components/ui';
import { Typography, useAppTheme } from '@/theme';

export default function CategoriesScreen() {
  const { colors } = useAppTheme();

  return (
    <ScreenContainer scroll>
      <Text style={[Typography.h1, { color: colors.text }]}>Categories</Text>
      <Card variant="outlined">
        <EmptyState
          title="Cakes & Cookies"
          description="Category browsing (/api/v1/categories) will be connected in the catalog phase."
        />
      </Card>
    </ScreenContainer>
  );
}
