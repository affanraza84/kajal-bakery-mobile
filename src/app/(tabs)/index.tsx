import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useMemo } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import {
  AppHeader,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  ProductRowSkeleton,
  SecondaryButton,
  SectionHeader,
} from '@/components/ui';
import { useQuickAddToCart } from '@/features/cart';
import {
  useCategoriesQuery,
  useProductsQuery,
  type CategorySummary,
  type Product,
} from '@/features/products';
import { ProductCard } from '@/features/products/components';
import { sortProducts } from '@/features/products/utils';
import { IconSizes, InputDimensions, Layout, Radii, Spacing, Typography, useAppTheme } from '@/theme';

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const { quickAdd, addingProductId } = useQuickAddToCart();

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
    <ScreenContainer
      scroll
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={colors.primary}
        />
      }>
      {/* Bakery Branding */}
      <View style={styles.brandRow}>
        <View style={[styles.brandMark, { backgroundColor: colors.accentSoft }]}>
          <SymbolView
            name={{ ios: 'birthday.cake.fill', android: 'cake', web: 'cake' }}
            tintColor={colors.primary}
            size={IconSizes.lg}
          />
        </View>
        <View style={styles.brandText}>
          <AppHeader
            eyebrow="HANDCRAFTED DAILY"
            title="Kajal Bakery"
            large
            subtitle="Artisan eggless cakes, cookies & celebration treats."
          />
        </View>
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
          size={IconSizes.sm}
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
        <PrimaryButton
          label="Shop Now"
          size="sm"
          onPress={() => router.push('/(tabs)/products')}
        />
      </Card>

      {/* Compact Custom Cake Banner */}
      <Card variant="outlined" style={styles.customBanner}>
        <View style={styles.customBannerRow}>
          <View style={[styles.customIconWrap, { backgroundColor: colors.accentSoft }]}>
            <SymbolView
              name={{ ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' }}
              tintColor={colors.primary}
              size={IconSizes.md}
            />
          </View>
          <View style={styles.customBannerText}>
            <Text style={[Typography.bodyMedium, { color: colors.text }]}>
              Need a custom celebration cake?
            </Text>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              Tailored eggless themes &amp; flavors
            </Text>
          </View>
          <SecondaryButton
            label="Request"
            size="sm"
            onPress={() => router.push('/custom-orders')}
          />
        </View>
      </Card>

      {/* Categories */}
      <View style={styles.section}>
        <SectionHeader
          title="Categories"
          actionLabel="See All"
          onAction={() => router.push('/(tabs)/categories')}
        />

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
                accessibilityRole="button"
                accessibilityLabel={`${cat.name}, ${cat.count} ${cat.count === 1 ? 'item' : 'items'}`}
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
        <SectionHeader
          title="Featured Treats"
          actionLabel="View All"
          onAction={() => router.push('/(tabs)/products')}
        />

        {featuredQuery.isLoading ? (
          <ProductRowSkeleton />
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
            style={styles.bleedList}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={handleOpenProduct}
                onQuickAdd={quickAdd}
                adding={addingProductId === item.id}
                style={styles.horizontalCard}
              />
            )}
          />
        )}
      </View>

      {/* Best Sellers */}
      <View style={styles.section}>
        <SectionHeader
          title="Best Sellers"
          actionLabel="View All"
          onAction={() => router.push('/(tabs)/products')}
        />
        {catalogQuery.isLoading ? (
          <ProductRowSkeleton />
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
            style={styles.bleedList}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={handleOpenProduct}
                onQuickAdd={quickAdd}
                adding={addingProductId === item.id}
                style={styles.horizontalCard}
              />
            )}
          />
        )}
      </View>

      {/* New Arrivals */}
      <View style={styles.section}>
        <SectionHeader
          title="New Arrivals"
          actionLabel="View All"
          onAction={() => router.push('/(tabs)/products')}
        />
        {catalogQuery.isLoading ? (
          <ProductRowSkeleton />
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
            style={styles.bleedList}
            contentContainerStyle={styles.horizontalList}
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={handleOpenProduct}
                onQuickAdd={quickAdd}
                adding={addingProductId === item.id}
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
  brandRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  brandMark: {
    width: 44,
    height: 44,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  brandText: {
    flex: 1,
  },
  searchEntry: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: InputDimensions.paddingHorizontal,
    minHeight: InputDimensions.minHeight,
  },
  promoBanner: {
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  promoContent: {
    gap: Spacing.xs,
  },
  customBanner: {
    paddingVertical: Spacing.md,
  },
  customBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  customIconWrap: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customBannerText: {
    flex: 1,
    gap: 2,
  },
  section: {
    gap: Spacing.md,
    marginTop: Spacing.sm,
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
  bleedList: {
    marginHorizontal: -Layout.screenPadding,
  },
  horizontalList: {
    gap: Spacing.md,
    paddingHorizontal: Layout.screenPadding,
  },
  horizontalCard: {
    width: 172,
  },
});
