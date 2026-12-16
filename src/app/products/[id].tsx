import { router, useLocalSearchParams } from 'expo-router';
import React, { useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  QuantityStepper,
  SecondaryButton,
} from '@/components/ui';
import { useAddToCartMutation } from '@/features/cart';
import { useProductDetailQuery } from '@/features/products';
import { ProductImage } from '@/features/products/components';
import { resolveMobileImageUrl } from '@/features/products/utils';
import { useAuthStore } from '@/stores/authStore';
import { MAX_CART_ITEM_QUANTITY, useCartDraftStore } from '@/stores/cartDraftStore';
import { toast } from '@/stores/uiStore';
import { ImageSizes, Layout, Radii, Spacing, Typography, useAppTheme } from '@/theme';
import { getFeedbackErrorMessage } from '@/utils/feedbackError';
import { formatPaiseToInr } from '@/utils/formatCurrency';

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const { width } = useWindowDimensions();

  const authStatus = useAuthStore((s) => s.status);
  const detailQuery = useProductDetailQuery(id);
  const addToServerCart = useAddToCartMutation();
  const addDraftItem = useCartDraftStore((s) => s.addDraftItem);

  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);
  const isAddingRef = useRef(false);

  const product = detailQuery.data;
  const imageWidth = Math.max(260, width - Layout.screenPadding * 2);
  const maxAllowed = product
    ? Math.min(MAX_CART_ITEM_QUANTITY, product.stock > 0 ? product.stock : MAX_CART_ITEM_QUANTITY)
    : MAX_CART_ITEM_QUANTITY;

  async function handleAddToCart() {
    if (
      !product ||
      !product.isAvailable ||
      product.stock <= 0 ||
      addToServerCart.isPending ||
      isAddingRef.current
    ) {
      return;
    }
    setCartError(null);

    if (authStatus === 'authenticated') {
      isAddingRef.current = true;
      try {
        await addToServerCart.mutateAsync({
          productId: product.id,
          quantity,
        });
        setAddedFeedback(true);
        toast.success(`${product.name} added to cart.`);
      } catch (err) {
        const msg = getFeedbackErrorMessage(err, 'Failed to add item to cart.');
        setCartError(msg);
        toast.error(msg);
      } finally {
        isAddingRef.current = false;
      }
      return;
    }

    addDraftItem(product.id, quantity);
    setAddedFeedback(true);
    toast.success(`${product.name} added to cart.`);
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
            <View style={styles.galleryWrap}>
              <FlatList
                horizontal
                pagingEnabled
                data={product.images}
                keyExtractor={(img, index) => `${img}-${index}`}
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => {
                  const idx = Math.round(e.nativeEvent.contentOffset.x / imageWidth);
                  setActiveImageIndex(idx);
                }}
                renderItem={({ item, index }) => (
                  <View style={{ width: imageWidth }}>
                    <ProductImage
                      uri={resolveMobileImageUrl(item, product.imagePaths[index])}
                      aspectRatio={ImageSizes.heroAspectRatio}
                      borderRadius={Radii.lg}
                    />
                  </View>
                )}
              />
              {product.images.length > 1 ? (
                <View style={styles.dotsRow}>
                  {product.images.map((_, idx) => (
                    <View
                      key={idx}
                      style={[
                        styles.dot,
                        {
                          backgroundColor:
                            idx === activeImageIndex ? colors.primary : colors.border,
                          width: idx === activeImageIndex ? 16 : 6,
                        },
                      ]}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          ) : (
            <ProductImage uri={null} aspectRatio={ImageSizes.heroAspectRatio} borderRadius={Radii.lg} />
          )}

          {/* Header & Price */}
          <View style={styles.headerBlock}>
            <View style={styles.badgeRow}>
              <Text style={[Typography.label, { color: colors.primary }]}>
                {product.category === 'cake' ? 'CAKE' : 'COOKIE'}
              </Text>
              <Badge
                label={
                  product.isAvailable && product.stock > 0
                    ? `In Stock (${product.stock})`
                    : 'Out of Stock'
                }
                tone={product.isAvailable && product.stock > 0 ? 'success' : 'error'}
              />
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
                  <Badge key={ingredient} label={ingredient} tone="neutral" size="md" />
                ))}
              </View>
            </Card>
          ) : null}

          {/* Purchase Card */}
          <Card variant="elevated" style={styles.actionCard}>
            <View style={styles.qtyRow}>
              <View>
                <Text style={[Typography.label, { color: colors.textMuted }]}>QUANTITY</Text>
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  Max {maxAllowed} per order
                </Text>
              </View>
              <QuantityStepper
                value={quantity}
                min={1}
                max={maxAllowed}
                onDecrement={() => {
                  setQuantity((q) => Math.max(1, q - 1));
                  setAddedFeedback(false);
                }}
                onIncrement={() => {
                  setQuantity((q) => Math.min(maxAllowed, q + 1));
                  setAddedFeedback(false);
                }}
              />
            </View>

            {cartError ? (
              <Text style={[Typography.caption, { color: colors.error }]}>{cartError}</Text>
            ) : null}

            <PrimaryButton
              label={
                product.isAvailable && product.stock > 0
                  ? `Add to Cart • ${formatPaiseToInr(product.priceInPaise * quantity)}`
                  : 'Currently Unavailable'
              }
              loading={addToServerCart.isPending}
              disabled={!product.isAvailable || product.stock <= 0}
              fullWidth
              onPress={handleAddToCart}
            />

            {addedFeedback ? (
              <SecondaryButton
                label="Added! View Cart"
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
  galleryWrap: {
    gap: Spacing.sm,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    height: 6,
    borderRadius: Radii.full,
  },
  headerBlock: {
    gap: Spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionCard: {
    gap: Spacing.sm,
  },
  ingredientsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  actionCard: {
    gap: Spacing.md,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
