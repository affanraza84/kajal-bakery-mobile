import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import {
  BottomSheetModal,
  Button,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
} from '@/components/ui';
import {
  useInfiniteProductsQuery,
  type Product,
  type ProductCategory,
  type ProductSortOption,
} from '@/features/products';
import { FilterChip, ProductCard } from '@/features/products/components';
import { sortProducts } from '@/features/products/utils';
import { Spacing, Typography, useAppTheme } from '@/theme';

const SORT_LABELS: Record<ProductSortOption, string> = {
  default: 'Recommended',
  price_asc: 'Price: Low to High',
  price_desc: 'Price: High to Low',
  newest: 'Newest',
};

export default function ProductsScreen() {
  const { colors } = useAppTheme();
  const params = useLocalSearchParams<{ category?: string; focusSearch?: string }>();

  const selectedCategory: ProductCategory | undefined =
    params.category === 'cake' || params.category === 'cookie'
      ? params.category
      : undefined;

  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<ProductSortOption>('default');
  const [sortSheetOpen, setSortSheetOpen] = useState(false);

  const setSelectedCategory = useCallback((category: ProductCategory | undefined) => {
    router.setParams({ category: category ?? '' });
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const query = useInfiniteProductsQuery({
    category: selectedCategory,
    featured: featuredOnly ? true : undefined,
    search: debouncedSearch || undefined,
    limit: 12,
  });

  const products = useMemo(() => {
    const flat = query.data?.pages.flatMap((page) => page.products) ?? [];
    return sortProducts(flat, sortBy);
  }, [query.data, sortBy]);

  const handlePressProduct = useCallback((product: Product) => {
    router.push({ pathname: '/products/[id]', params: { id: product.id } });
  }, []);

  const handleLoadMore = useCallback(() => {
    if (query.hasNextPage && !query.isFetchingNextPage) {
      query.fetchNextPage();
    }
  }, [query]);

  function clearFilters() {
    setSelectedCategory(undefined);
    setFeaturedOnly(false);
    setSearchInput('');
    setDebouncedSearch('');
    setSortBy('default');
  }

  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={[Typography.h1, { color: colors.text }]}>Products</Text>
        <Button
          label={`Sort: ${SORT_LABELS[sortBy]}`}
          variant="outline"
          size="sm"
          onPress={() => setSortSheetOpen(true)}
        />
      </View>

      <Input
        value={searchInput}
        onChangeText={setSearchInput}
        placeholder="Search cakes, cookies..."
        autoFocus={params.focusSearch === '1'}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterBar}
        contentContainerStyle={styles.filterContent}>
        <FilterChip
          label="All"
          selected={!selectedCategory}
          onPress={() => setSelectedCategory(undefined)}
        />
        <FilterChip
          label="Cakes"
          selected={selectedCategory === 'cake'}
          onPress={() => setSelectedCategory('cake')}
        />
        <FilterChip
          label="Cookies"
          selected={selectedCategory === 'cookie'}
          onPress={() => setSelectedCategory('cookie')}
        />
        <FilterChip
          label="Featured"
          selected={featuredOnly}
          onPress={() => setFeaturedOnly((prev) => !prev)}
        />
      </ScrollView>

      {query.isLoading ? (
        <LoadingState fullScreen message="Loading bakery menu..." />
      ) : query.isError ? (
        <ErrorState
          title="Could not load products"
          message={query.error.message}
          onRetry={() => query.refetch()}
        />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          description={
            debouncedSearch || selectedCategory || featuredOnly
              ? 'Try clearing your search or filters to see more treats.'
              : 'The catalogue is currently empty.'
          }
          actionLabel={
            debouncedSearch || selectedCategory || featuredOnly
              ? 'Clear Filters'
              : undefined
          }
          onAction={clearFilters}
        />
      ) : (
        <FlatList
          data={products}
          numColumns={2}
          keyExtractor={(item) => item.id}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={query.isRefetching && !query.isFetchingNextPage}
          onRefresh={() => query.refetch()}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <ProductCard
              product={item}
              onPress={handlePressProduct}
              style={styles.gridCard}
            />
          )}
          ListFooterComponent={
            query.isFetchingNextPage ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : undefined
          }
        />
      )}

      <BottomSheetModal
        visible={sortSheetOpen}
        title="Sort Products"
        onClose={() => setSortSheetOpen(false)}>
        <View style={styles.sortOptions}>
          {(Object.keys(SORT_LABELS) as ProductSortOption[]).map((option) => (
            <Button
              key={option}
              label={SORT_LABELS[option]}
              variant={sortBy === option ? 'primary' : 'outline'}
              fullWidth
              onPress={() => {
                setSortBy(option);
                setSortSheetOpen(false);
              }}
            />
          ))}
        </View>
      </BottomSheetModal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
    paddingBottom: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  filterBar: {
    flexGrow: 0,
    flexShrink: 0,
  },
  filterContent: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  columnWrapper: {
    gap: Spacing.md,
  },
  listContent: {
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  gridCard: {
    flex: 1,
    maxWidth: '48.5%',
  },
  footerLoader: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
  sortOptions: {
    gap: Spacing.sm,
  },
});
