import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui';
import { useProductDetailQuery } from '@/features/products';
import { ProductImage } from '@/features/products/components';
import { resolveMobileImageUrl } from '@/features/products/utils';
import { useCartDraftStore } from '@/stores/cartDraftStore';
import { Radii, Spacing, Typography, useAppTheme } from '@/theme';
import { formatPaiseToInr } from '@/utils/formatCurrency';

const MAX_ITEM_QUANTITY = 20;

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();

  const detailQuery = useProductDetailQuery(id);
  const draftItems = useCartDraftStore((s) => s.items);
  const setDraftItems = useCartDraftStore((s) => s.setDraftItems);

  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const product = detailQuery.data;
  const imageWidth = Math.max(260, width - Spacing.lg * 2);

  function handleAddToCart() {
    if (!product) return;

    const existing = draftItems.find((item) => item.productId === product.id);
    const nextQty = Math.min(MAX_ITEM_QUANTITY, (existing?.quantity ?? 0) + quantity);

    const updated = existing
      ? draftItems.map((item) =>
          item.productId === product.id ? { ...item, quantity: nextQty } : item
        )
      : [...draftItems, { productId: product.id, quantity: nextQty }];

    setDraftItems(updated);
    setAddedFeedback(true);
  }

  return (
    <ScreenContainer scroll edges={['bottom']}>
      {detailQuery.isLoading ? (
        <LoadingState fullScreen message="Loading product details..." />
      ) : detailQuery.isError ? (
        <ErrorState
          title="Could not load product"
          message={detailQuery.error.message}
          onRetry={() => detailQuery.refetch()}
        />
      ) : !product ? (
        <EmptyState
          title="Product not found"
          description="This item may no longer be available."
          actionLabel="Back to Products"
          onAction={() => router.replace('/(tabs)/products')}
        />
      ) : (
        <View style={styles.content}>
          {/* Image Gallery */}
          {product.images.length > 0 ? (
            <FlatList
              horizontal
              pagingEnabled
              data={product.images}
              keyExtractor={(img, index) => `${img}-${index}`}
              showsHorizontalScrollIndicator={false}
              renderItem={({ item, index }) => (
                <View style={{ width: imageWidth }}>
                  <ProductImage
                    uri={resolveMobileImageUrl(item, product.imagePaths[index])}
                    aspectRatio={1}
                    borderRadius={Radii.lg}
                  />
                </View>
              )}
            />
          ) : (
            <ProductImage uri={null} aspectRatio={1} borderRadius={Radii.lg} />
          )}

          {/* Header & Price */}
          <View style={styles.headerBlock}>
            <View style={styles.badgeRow}>
              <Text style={[Typography.label, { color: colors.primary }]}>
                {product.category === 'cake' ? 'CAKE' : 'COOKIE'}
              </Text>
              <View
                style={[
                  styles.stockBadge,
                  {
                    backgroundColor:
                      product.isAvailable && product.stock > 0
                        ? colors.successSoft
                        : colors.errorSoft,
                  },
                ]}>
                <Text
                  style={[
                    Typography.label,
                    {
                      color:
                        product.isAvailable && product.stock > 0
                          ? colors.success
                          : colors.error,
                    },
                  ]}>
                  {product.isAvailable && product.stock > 0
                    ? `In Stock (${product.stock})`
                    : 'Out of Stock'}
                </Text>
              </View>
            </View>

            <Text style={[Typography.h1, { color: colors.text }]}>{product.name}</Text>
            <Text style={[Typography.h2, { color: colors.primary }]}>
              {formatPaiseToInr(product.priceInPaise)}
            </Text>
          </View>

          {/* Description */}
          <Card variant="outlined" style={styles.sectionCard}>
            <Text style={[Typography.label, { color: colors.textMuted }]}>DESCRIPTION</Text>
            <Text style={[Typography.body, { color: colors.textSecondary }]}>
              {product.description}
            </Text>
          </Card>

          {/* Ingredients */}
          {product.ingredients.length > 0 ? (
            <Card variant="outlined" style={styles.sectionCard}>
              <Text style={[Typography.label, { color: colors.textMuted }]}>INGREDIENTS</Text>
              <View style={styles.ingredientsWrap}>
                {product.ingredients.map((ingredient) => (
                  <View
                    key={ingredient}
                    style={[styles.ingredientPill, { backgroundColor: colors.surfaceMuted }]}>
                    <Text style={[Typography.caption, { color: colors.text }]}>
                      {ingredient}
                    </Text>
                  </View>
                ))}
              </View>
            </Card>
          ) : null}

          {/* Quantity & Add to Cart */}
          <Card variant="elevated" style={styles.actionCard}>
            <View style={styles.qtyRow}>
              <Text style={[Typography.bodyMedium, { color: colors.text }]}>Quantity</Text>
              <View style={styles.qtyControls}>
                <Button
                  label="-"
                  variant="outline"
                  size="sm"
                  disabled={quantity <= 1}
                  onPress={() => {
                    setQuantity((q) => Math.max(1, q - 1));
                    setAddedFeedback(false);
                  }}
                />
                <Text style={[Typography.h3, styles.qtyValue, { color: colors.text }]}>
                  {quantity}
                </Text>
                <Button
                  label="+"
                  variant="outline"
                  size="sm"
                  disabled={
                    quantity >= Math.min(MAX_ITEM_QUANTITY, product.stock || MAX_ITEM_QUANTITY)
                  }
                  onPress={() => {
                    setQuantity((q) =>
                      Math.min(MAX_ITEM_QUANTITY, product.stock || MAX_ITEM_QUANTITY, q + 1)
                    );
                    setAddedFeedback(false);
                  }}
                />
              </View>
            </View>

            <Button
              label={
                product.isAvailable && product.stock > 0
                  ? `Add to Cart • ${formatPaiseToInr(product.priceInPaise * quantity)}`
                  : 'Currently Unavailable'
              }
              disabled={!product.isAvailable || product.stock <= 0}
              fullWidth
              onPress={handleAddToCart}
            />

            {addedFeedback ? (
              <Button
                label="Added! View Cart"
                variant="secondary"
                fullWidth
                onPress={() => router.push('/(tabs)/cart')}
              />
            ) : null}
          </Card>
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.lg,
  },
  headerBlock: {
    gap: Spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stockBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.full,
  },
  sectionCard: {
    gap: Spacing.sm,
  },
  ingredientsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  ingredientPill: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radii.full,
  },
  actionCard: {
    gap: Spacing.md,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  qtyValue: {
    minWidth: 28,
    textAlign: 'center',
  },
});
