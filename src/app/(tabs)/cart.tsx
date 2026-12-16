import { useQueries } from '@tanstack/react-query';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui';
import {
  useClearCartMutation,
  useRemoveCartItemMutation,
  useServerCartQuery,
  useUpdateCartItemMutation,
} from '@/features/cart';
import { useOrderQuoteQuery } from '@/features/checkout';
import { PriceBreakdownCard } from '@/features/checkout/components/PriceBreakdownCard';
import { fetchProductById, productKeys } from '@/features/products';
import { ProductImage } from '@/features/products/components';
import { resolveMobileImageUrl } from '@/features/products/utils';
import { useAuthStore } from '@/stores/authStore';
import { MAX_CART_ITEM_QUANTITY, useCartDraftStore } from '@/stores/cartDraftStore';
import { Spacing, Typography, useAppTheme } from '@/theme';
import { formatPaiseToInr } from '@/utils/formatCurrency';

export default function CartScreen() {
  const { colors } = useAppTheme();
  const authStatus = useAuthStore((s) => s.status);
  const isAuthenticated = authStatus === 'authenticated';

  const serverCartQuery = useServerCartQuery();
  const updateMutation = useUpdateCartItemMutation();
  const removeMutation = useRemoveCartItemMutation();
  const clearMutation = useClearCartMutation();

  const draftItems = useCartDraftStore((s) => s.items);
  const updateDraftQuantity = useCartDraftStore((s) => s.updateDraftQuantity);
  const removeDraftItem = useCartDraftStore((s) => s.removeDraftItem);
  const clearDraft = useCartDraftStore((s) => s.clearDraft);

  const [actionError, setActionError] = useState<string | null>(null);

  // Hydrate guest draft items from real product API so no prices are stored locally
  const guestProductQueries = useQueries({
    queries: !isAuthenticated
      ? draftItems.map((draft) => ({
          queryKey: productKeys.detail(draft.productId),
          queryFn: ({ signal }: { signal: AbortSignal }) =>
            fetchProductById(draft.productId, signal),
        }))
      : [],
  });

  const serverItems = serverCartQuery.data?.items;
  const quoteItems = useMemo(() => {
    if (!isAuthenticated || !serverItems) return [];
    return serverItems.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));
  }, [isAuthenticated, serverItems]);

  const quoteQuery = useOrderQuoteQuery(quoteItems);

  const isMutating =
    updateMutation.isPending || removeMutation.isPending || clearMutation.isPending;

  function confirmClear() {
    Alert.alert('Clear Cart', 'Remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          setActionError(null);
          if (isAuthenticated) {
            void clearMutation.mutateAsync().catch((err) => {
              setActionError(err instanceof Error ? err.message : 'Failed to clear cart.');
            });
          } else {
            clearDraft();
          }
        },
      },
    ]);
  }

  if (authStatus === 'loading') {
    return (
      <ScreenContainer>
        <LoadingState fullScreen message="Restoring your cart..." />
      </ScreenContainer>
    );
  }

  if (isAuthenticated) {
    const cart = serverCartQuery.data;
    const items = cart?.items ?? [];

    return (
      <ScreenContainer scroll>
        <RefreshControl
          refreshing={serverCartQuery.isRefetching}
          onRefresh={() => {
            void serverCartQuery.refetch();
            void quoteQuery.refetch();
          }}
          tintColor={colors.primary}
        />

        <View style={styles.header}>
          <Text style={[Typography.h1, { color: colors.text }]}>Cart</Text>
          {items.length > 0 ? (
            <Button label="Clear" variant="ghost" size="sm" onPress={confirmClear} />
          ) : null}
        </View>

        {serverCartQuery.isLoading ? (
          <LoadingState fullScreen message="Loading your cart..." />
        ) : serverCartQuery.isError ? (
          <ErrorState
            title="Could not load cart"
            message={serverCartQuery.error.message}
            onRetry={() => serverCartQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <Card variant="outlined">
            <EmptyState
              title="Your cart is empty"
              description="Add freshly baked cakes or cookies to get started."
              actionLabel="Browse Products"
              onAction={() => router.push('/(tabs)/products')}
            />
          </Card>
        ) : (
          <View style={styles.content}>
            {actionError ? (
              <Text style={[Typography.caption, { color: colors.error }]}>{actionError}</Text>
            ) : null}

            {items.map((item) => (
              <Card key={item.productId} variant="elevated" style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <ProductImage
                    uri={resolveMobileImageUrl(item.image)}
                    style={styles.thumb}
                  />
                  <View style={styles.itemInfo}>
                    <Text style={[Typography.bodyMedium, { color: colors.text }]} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      {formatPaiseToInr(item.priceInPaise)} each
                    </Text>
                    <Text style={[Typography.h3, { color: colors.primary }]}>
                      {formatPaiseToInr(item.priceInPaise * item.quantity)}
                    </Text>
                  </View>
                </View>

                <View style={styles.itemActions}>
                  <View style={styles.qtyControls}>
                    <Button
                      label="-"
                      variant="outline"
                      size="sm"
                      disabled={isMutating}
                      onPress={() => {
                        setActionError(null);
                        void updateMutation
                          .mutateAsync({
                            productId: item.productId,
                            quantity: item.quantity - 1,
                          })
                          .catch((err) =>
                            setActionError(
                              err instanceof Error ? err.message : 'Failed to update quantity.'
                            )
                          );
                      }}
                    />
                    <Text style={[Typography.bodyMedium, styles.qtyText, { color: colors.text }]}>
                      {item.quantity}
                    </Text>
                    <Button
                      label="+"
                      variant="outline"
                      size="sm"
                      disabled={isMutating || item.quantity >= MAX_CART_ITEM_QUANTITY}
                      onPress={() => {
                        setActionError(null);
                        void updateMutation
                          .mutateAsync({
                            productId: item.productId,
                            quantity: item.quantity + 1,
                          })
                          .catch((err) =>
                            setActionError(
                              err instanceof Error ? err.message : 'Failed to update quantity.'
                            )
                          );
                      }}
                    />
                  </View>

                  <Button
                    label="Remove"
                    variant="ghost"
                    size="sm"
                    disabled={isMutating}
                    onPress={() => {
                      setActionError(null);
                      void removeMutation.mutateAsync(item.productId).catch((err) =>
                        setActionError(
                          err instanceof Error ? err.message : 'Failed to remove item.'
                        )
                      );
                    }}
                  />
                </View>
              </Card>
            ))}

            {quoteQuery.isError ? (
              <ErrorState
                title="Quote Unavailable"
                message={quoteQuery.error.message}
                onRetry={() => quoteQuery.refetch()}
              />
            ) : (
              <PriceBreakdownCard
                subtotalInPaise={quoteQuery.data?.subtotalInPaise ?? cart?.subtotalInPaise ?? 0}
                discountInPaise={quoteQuery.data?.discountInPaise ?? 0}
                deliveryFeeInPaise={quoteQuery.data?.deliveryFeeInPaise}
                totalInPaise={quoteQuery.data?.totalInPaise ?? cart?.subtotalInPaise ?? 0}
                isEstimated
              />
            )}

            <Button
              label="Proceed to Checkout"
              fullWidth
              disabled={quoteQuery.isError || isMutating}
              onPress={() => router.push('/checkout')}
            />
          </View>
        )}
      </ScreenContainer>
    );
  }

  // Guest persisted draft cart
  const guestLoading = guestProductQueries.some((q) => q.isLoading);
  const guestSubtotal = draftItems.reduce((sum, draft, idx) => {
    const product = guestProductQueries[idx]?.data;
    if (!product) return sum;
    return sum + product.priceInPaise * draft.quantity;
  }, 0);

  return (
    <ScreenContainer scroll>
      <View style={styles.header}>
        <Text style={[Typography.h1, { color: colors.text }]}>Cart</Text>
        {draftItems.length > 0 ? (
          <Button label="Clear" variant="ghost" size="sm" onPress={confirmClear} />
        ) : null}
      </View>

      {draftItems.length === 0 ? (
        <Card variant="outlined">
          <EmptyState
            title="Your cart is empty"
            description="Browse our cakes and cookies to add items to your cart."
            actionLabel="Browse Products"
            onAction={() => router.push('/(tabs)/products')}
          />
        </Card>
      ) : guestLoading ? (
        <LoadingState message="Loading cart items..." />
      ) : (
        <View style={styles.content}>
          {draftItems.map((draft, idx) => {
            const product = guestProductQueries[idx]?.data;
            const unavailable = product && (!product.isAvailable || product.stock <= 0);

            return (
              <Card key={draft.productId} variant="elevated" style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <ProductImage
                    uri={
                      product
                        ? resolveMobileImageUrl(product.images[0], product.imagePaths[0])
                        : null
                    }
                    style={styles.thumb}
                  />
                  <View style={styles.itemInfo}>
                    <Text style={[Typography.bodyMedium, { color: colors.text }]} numberOfLines={2}>
                      {product?.name ?? 'Bakery Item'}
                    </Text>
                    {product ? (
                      <Text style={[Typography.h3, { color: colors.primary }]}>
                        {formatPaiseToInr(product.priceInPaise * draft.quantity)}
                      </Text>
                    ) : null}
                    {unavailable ? (
                      <Text style={[Typography.caption, { color: colors.error }]}>
                        Currently unavailable
                      </Text>
                    ) : null}
                  </View>
                </View>

                <View style={styles.itemActions}>
                  <View style={styles.qtyControls}>
                    <Button
                      label="-"
                      variant="outline"
                      size="sm"
                      onPress={() => updateDraftQuantity(draft.productId, draft.quantity - 1)}
                    />
                    <Text style={[Typography.bodyMedium, styles.qtyText, { color: colors.text }]}>
                      {draft.quantity}
                    </Text>
                    <Button
                      label="+"
                      variant="outline"
                      size="sm"
                      disabled={draft.quantity >= MAX_CART_ITEM_QUANTITY}
                      onPress={() => updateDraftQuantity(draft.productId, draft.quantity + 1)}
                    />
                  </View>
                  <Button
                    label="Remove"
                    variant="ghost"
                    size="sm"
                    onPress={() => removeDraftItem(draft.productId)}
                  />
                </View>
              </Card>
            );
          })}

          <PriceBreakdownCard subtotalInPaise={guestSubtotal} isEstimated />

          <Button
            label="Sign In to Checkout"
            fullWidth
            onPress={() => router.push('/(auth)/welcome')}
          />
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  content: {
    gap: Spacing.md,
  },
  itemCard: {
    gap: Spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  thumb: {
    width: 76,
    height: 76,
  },
  itemInfo: {
    flex: 1,
    gap: 4,
    justifyContent: 'center',
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  qtyText: {
    minWidth: 24,
    textAlign: 'center',
  },
});
