import { router } from 'expo-router';
import React from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card, EmptyState, ErrorState, LoadingState } from '@/components/ui';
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
    <ScreenContainer scroll>
      <RefreshControl
        refreshing={categoriesQuery.isRefetching}
        onRefresh={() => {
          void categoriesQuery.refetch();
        }}
        tintColor={colors.primary}
      />

      <View style={styles.header}>
        <Text style={[Typography.h1, { color: colors.text }]}>Categories</Text>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          Browse Kajal Bakery by collection.
        </Text>
      </View>

      {categoriesQuery.isLoading ? (
        <LoadingState message="Loading categories..." />
      ) : categoriesQuery.isError ? (
        <ErrorState
          title="Could not load categories"
          message={categoriesQuery.error.message}
          onRetry={() => categoriesQuery.refetch()}
        />
      ) : !categoriesQuery.data?.length ? (
        <EmptyState
          title="No categories available"
          description="Check back soon for our latest bakery collections."
        />
      ) : (
        <View style={styles.list}>
          {categoriesQuery.data.map((category) => (
            <Pressable
              key={category.slug}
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
                  <Text style={[Typography.label, { color: colors.primary }]}>
                    {category.count} {category.count === 1 ? 'ITEM' : 'ITEMS'}
                  </Text>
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
  header: {
    gap: Spacing.xs,
  },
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
  },
});
