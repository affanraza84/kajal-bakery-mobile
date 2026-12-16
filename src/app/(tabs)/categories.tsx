import { router } from 'expo-router';
import React from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppHeader, Badge, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui';
import { useCategoriesQuery } from '@/features/products';
import { Spacing, Typography, useAppTheme } from '@/theme';

const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  cake: 'Celebration cakes, chocolate classics, and handcrafted eggless sponges.',
  cookie: 'Crisp butter cookies, nut biscuits, and tea-time bakery favorites.',
};

export default function CategoriesScreen() {
  const { colors } = useAppTheme();
  const categoriesQuery = useCategoriesQuery();

  return (
    <ScreenContainer
      scroll
      refreshControl={
        <RefreshControl
          refreshing={categoriesQuery.isRefetching}
          onRefresh={() => {
            void categoriesQuery.refetch();
          }}
          tintColor={colors.primary}
        />
      }>
      <AppHeader
        title="Categories"
        subtitle="Browse Kajal Bakery by collection."
      />

      {categoriesQuery.isLoading ? (
        <LoadingState message="Loading categories..." />
      ) : categoriesQuery.isError ? (
        <Card variant="outlined">
          <ErrorState
            title="Could not load categories"
            message={categoriesQuery.error.message}
            onRetry={() => categoriesQuery.refetch()}
          />
        </Card>
      ) : !categoriesQuery.data?.length ? (
        <Card variant="outlined">
          <EmptyState
            title="No categories available"
            description="Check back soon for our latest bakery collections."
          />
        </Card>
      ) : (
        <View style={styles.list}>
          {categoriesQuery.data.map((category) => (
            <Pressable
              key={category.slug}
              accessibilityRole="button"
              accessibilityLabel={`${category.name}, ${category.count} ${category.count === 1 ? 'item' : 'items'}`}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/products',
                  params: { category: category.slug },
                })
              }
              style={({ pressed }) => [{ opacity: pressed ? 0.88 : 1 }]}>
              <Card variant="elevated" style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={[Typography.h2, { color: colors.text }]}>
                    {category.name}
                  </Text>
                  <Badge
                    label={`${category.count} ${category.count === 1 ? 'ITEM' : 'ITEMS'}`}
                    tone="primary"
                    size="sm"
                  />
                </View>
                <Text style={[Typography.body, { color: colors.textSecondary }]}>
                  {CATEGORY_DESCRIPTIONS[category.slug] ?? 'Freshly baked selections.'}
                </Text>
              </Card>
            </Pressable>
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.md,
  },
  card: {
    gap: Spacing.sm,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
});
