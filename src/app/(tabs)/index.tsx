import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui';
import {
  useCategoriesQuery,
  useProductsQuery,
  type CategorySummary,
  type Product,
} from '@/features/products';
import { ProductCard } from '@/features/products/components';
import { sortProducts } from '@/features/products/utils';
import { Radii, Spacing, Typography, useAppTheme } from '@/theme';

export default function HomeScreen() {
  const { colors } = useAppTheme();

  const categoriesQuery = useCategoriesQuery();
  const featuredQuery = useProductsQuery({ featured: true, limit: 10 });
  const catalogQuery = useProductsQuery({ limit: 20 });

  const isRefreshing =
    categoriesQuery.isRefetching || featuredQuery.isRefetching || catalogQuery.isRefetching;

  function handleRefresh() {
    categoriesQuery.refetch();
    featuredQuery.refetch();
    catalogQuery.refetch();
  }

  function handleOpenProduct(product: Product) {
    router.push({ pathname: '/products/[id]', params: { id: product.id } });
  }

  function handleOpenCategory(category: CategorySummary) {
    router.push({ pathname: '/(tabs)/products', params: { category: category.slug } });
  }

  const featuredProducts = featuredQuery.data?.products ?? [];
  const allProducts = catalogQuery.data?.products;

  const newArrivals = useMemo(() => {
    if (!allProducts) return [];
    return sortProducts(allProducts, 'newest').slice(0, 6);
  }, [allProducts]);

  const popularProducts = useMemo(() => {
    if (!allProducts) return [];
    return allProducts.filter((p) => p.isFeatured || p.isAvailable).slice(0, 6);
  }, [allProducts]);

  return (
    <ScreenContainer scroll>
      <RefreshControl
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
        tintColor={colors.primary}
      />

      {/* Bakery Branding */}
      <View style={styles.header}>
        <Text style={[Typography.label, { color: colors.primary }]}>
          HANDCRAFTED DAILY
        </Text>
        <Text style={[Typography.display, { color: colors.text }]}>Kajal Bakery</Text>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          Artisan eggless cakes, cookies &amp; custom celebration treats.
        </Text>
      </View>

      {/* Search Entry Point */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Search cakes and cookies"
        onPress={() => router.push({ pathname: '/(tabs)/products', params: { focusSearch: '1' } })}
        style={({ pressed }) => [
          styles.searchEntry,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: pressed ? 0.85 : 1,
          },
        ]}>
        <SymbolView
          name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }}
          tintColor={colors.textMuted}
          size={18}
        />
        <Text style={[Typography.body, { color: colors.textMuted }]}>
          Search cakes, cookies, flavors...
        </Text>
      </Pressable>

      {/* Promotional Banner */}
      <Card variant="filled" style={[styles.promoBanner, { backgroundColor: colors.accentSoft }]}>
        <View style={styles.promoContent}>
          <Text style={[Typography.label, { color: colors.primary }]}>FREE DELIVERY</Text>
          <Text style={[Typography.h2, { color: colors.text }]}>
            Free delivery on orders ₹1,000+
          </Text>
          <Text style={[Typography.caption, { color: colors.textSecondary }]}>
            Freshly baked to order. Standard delivery ₹49 below ₹1,000.
          </Text>
        </View>
        <Button
          label="Shop Now"
          size="sm"
          onPress={() => router.push('/(tabs)/products')}
        />
      </Card>

      {/* Custom Cake Banner */}
      <Card variant="outlined" style={styles.promoBanner}>
        <View style={styles.promoContent}>
          <Text style={[Typography.label, { color: colors.primary }]}>CUSTOM CAKES</Text>
          <Text style={[Typography.h3, { color: colors.text }]}>
            Planning a birthday or wedding?
          </Text>
          <Text style={[Typography.caption, { color: colors.textSecondary }]}>
            Request a custom eggless cake tailored to your theme and flavor.
          </Text>
        </View>
        <Button
          label="Request Custom Cake"
          variant="secondary"
          size="sm"
          onPress={() => router.push('/custom-orders')}
        />
      </Card>

      {/* Categories */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[Typography.h2, { color: colors.text }]}>Categories</Text>
          <Button
            label="See All"
            variant="ghost"
            size="sm"
            onPress={() => router.push('/(tabs)/categories')}
          />
        </View>

        {categoriesQuery.isLoading ? (
          <LoadingState message="Loading categories..." />
        ) : categoriesQuery.isError ? (
          <ErrorState
            message={categoriesQuery.error.message}
            onRetry={() => categoriesQuery.refetch()}
          />
        ) : !categoriesQuery.data?.length ? (
          <EmptyState title="No categories available" />
        ) : (
          <View style={styles.categoryGrid}>
            {categoriesQuery.data.map((cat) => (
              <Pressable
                key={cat.slug}
                onPress={() => handleOpenCategory(cat)}
                style={({ pressed }) => [
                  styles.categoryCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.85 : 1,
                  },
                ]}>
                <Text style={[Typography.h3, { color: colors.text }]}>{cat.name}</Text>
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  {cat.count} {cat.count === 1 ? 'item' : 'items'}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>

      {/* Featured Products */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[Typography.h2, { color: colors.text }]}>Featured Treats</Text>
          <Button
            label="View All"
            variant="ghost"
            size="sm"
            onPress={() => router.push('/(tabs)/products')}
          />
        </View>

        {featuredQuery.isLoading ? (
          <LoadingState message="Loading featured products..." />
        ) : featuredQuery.isError ? (
          <ErrorState
            message={featuredQuery.error.message}
            onRetry={() => featuredQuery.refetch()}
          />
        ) : featuredProducts.length === 0 ? (
          <EmptyState title="No featured products right now" />
        ) : (
          <FlatList
            horizontal
            data={featuredProducts}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={handleOpenProduct}
                style={styles.horizontalCard}
              />
            )}
          />
        )}
      </View>

      {/* Popular Products */}
      <View style={styles.section}>
        <Text style={[Typography.h2, { color: colors.text }]}>Popular</Text>
        {catalogQuery.isLoading ? (
          <LoadingState message="Loading popular treats..." />
        ) : catalogQuery.isError ? (
          <ErrorState
            message={catalogQuery.error.message}
            onRetry={() => catalogQuery.refetch()}
          />
        ) : popularProducts.length === 0 ? (
          <EmptyState title="Catalogue is currently empty" />
        ) : (
          <FlatList
            horizontal
            data={popularProducts}
            keyExtractor={(item) => `popular-${item.id}`}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={handleOpenProduct}
                style={styles.horizontalCard}
              />
            )}
          />
        )}
      </View>

      {/* New Arrivals */}
      <View style={styles.section}>
        <Text style={[Typography.h2, { color: colors.text }]}>New Arrivals</Text>
        {catalogQuery.isLoading ? (
          <LoadingState message="Loading new arrivals..." />
        ) : catalogQuery.isError ? (
          <ErrorState
            message={catalogQuery.error.message}
            onRetry={() => catalogQuery.refetch()}
          />
        ) : newArrivals.length === 0 ? (
          <EmptyState title="No new arrivals yet" />
        ) : (
          <FlatList
            horizontal
            data={newArrivals}
            keyExtractor={(item) => `new-${item.id}`}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={handleOpenProduct}
                style={styles.horizontalCard}
              />
            )}
          />
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.xs,
  },
  searchEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  promoBanner: {
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  promoContent: {
    gap: Spacing.xs,
  },
  section: {
    gap: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  categoryCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: Radii.lg,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
  horizontalList: {
    gap: Spacing.md,
    paddingRight: Spacing.sm,
  },
  horizontalCard: {
    width: 175,
  },
});
