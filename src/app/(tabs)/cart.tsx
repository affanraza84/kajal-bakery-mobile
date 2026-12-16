import { useQueries } from '@tanstack/react-query';
import { router } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import {
  AppHeader,
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  QuantityStepper,
} from '@/components/ui';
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
import { toast } from '@/stores/uiStore';
import { ImageSizes, Spacing, Typography, useAppTheme } from '@/theme';
import { getFeedbackErrorMessage } from '@/utils/feedbackError';
import { formatPaiseToInr } from '@/utils/formatCurrency';

interface CartItemCardProps {
  name: string;
  imageUri: string | null;
  unitPriceInPaise?: number;
  lineTotalInPaise?: number;
  quantity: number;
  maxQuantity: number;
  unavailable?: boolean;
  disabled?: boolean;
  onDecrement: () => void;
  onIncrement: () => void;
  onRemove: () => void;
}

function CartItemCard({
  name,
  imageUri,
  unitPriceInPaise,
  lineTotalInPaise,
  quantity,
  maxQuantity,
  unavailable = false,
  disabled = false,
  onDecrement,
  onIncrement,
  onRemove,
}: CartItemCardProps) {
  const { colors } = useAppTheme();

  return (
    <Card variant="elevated" style={styles.itemCard}>
      <View style={styles.itemRow}>
        <ProductImage uri={imageUri} style={styles.thumb} />
        <View style={styles.itemInfo}>
          <Text style={[Typography.bodyMedium, { color: colors.text }]} numberOfLines={2}>
            {name}
          </Text>
          {unitPriceInPaise !== undefined ? (
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              {formatPaiseToInr(unitPriceInPaise)} each
            </Text>
          ) : null}
          {lineTotalInPaise !== undefined ? (
            <Text style={[Typography.h3, { color: colors.primary }]}>
              {formatPaiseToInr(lineTotalInPaise)}
            </Text>
          ) : null}
          {unavailable ? <Badge label="Unavailable" tone="error" size="sm" /> : null}
        </View>
      </View>

      <View style={styles.itemActions}>
        <QuantityStepper
          value={quantity}
          min={0}
          max={maxQuantity}
          disabled={disabled}
          onDecrement={onDecrement}
          onIncrement={onIncrement}
        />

        <Button
          label="Remove"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onPress={onRemove}
        />
      </View>
    </Card>
  );
}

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
  const mutatingRef = useRef(false);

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
          if (mutatingRef.current) return;
          setActionError(null);
          if (isAuthenticated) {
            mutatingRef.current = true;
            void clearMutation
              .mutateAsync()
              .then(() => {
                toast.success('Cart cleared.');
              })
              .catch((err) => {
                const msg = getFeedbackErrorMessage(err, 'Failed to clear cart.');
                setActionError(msg);
                toast.error(msg);
              })
              .finally(() => {
                mutatingRef.current = false;
              });
          } else {
            clearDraft();
            toast.success('Cart cleared.');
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
      <ScreenContainer
        scroll
        refreshControl={
          <RefreshControl
            refreshing={serverCartQuery.isRefetching}
            onRefresh={() => {
              void serverCartQuery.refetch();
              void quoteQuery.refetch();
            }}
            tintColor={colors.primary}
          />
        }>
        <AppHeader
          title="Cart"
          subtitle={
            items.length > 0
              ? `${items.reduce((sum, i) => sum + i.quantity, 0)} items in your bag`
              : undefined
          }
          rightAction={
            items.length > 0 ? (
              <Button label="Clear" variant="ghost" size="sm" onPress={confirmClear} />
            ) : undefined
          }
        />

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
              <CartItemCard
                key={item.productId}
                name={item.name}
                imageUri={resolveMobileImageUrl(item.image)}
                unitPriceInPaise={item.priceInPaise}
                lineTotalInPaise={item.priceInPaise * item.quantity}
                quantity={item.quantity}
                maxQuantity={MAX_CART_ITEM_QUANTITY}
                disabled={isMutating}
                onDecrement={() => {
                  if (isMutating || mutatingRef.current) return;
                  const nextQty = item.quantity - 1;
                  setActionError(null);
                  mutatingRef.current = true;
                  void updateMutation
                    .mutateAsync({
                      productId: item.productId,
                      quantity: nextQty,
                    })
                    .then(() => {
                      toast.success(
                        nextQty < 1 ? 'Item removed from cart.' : 'Cart updated successfully.'
                      );
                    })
                    .catch((err) => {
                      const msg = getFeedbackErrorMessage(err, 'Failed to update quantity.');
                      setActionError(msg);
                      toast.error(msg);
                    })
                    .finally(() => {
                      mutatingRef.current = false;
                    });
                }}
                onIncrement={() => {
                  if (isMutating || mutatingRef.current) return;
                  setActionError(null);
                  mutatingRef.current = true;
                  void updateMutation
                    .mutateAsync({
                      productId: item.productId,
                      quantity: item.quantity + 1,
                    })
                    .then(() => {
                      toast.success('Cart updated successfully.');
                    })
                    .catch((err) => {
                      const msg = getFeedbackErrorMessage(err, 'Failed to update quantity.');
                      setActionError(msg);
                      toast.error(msg);
                    })
                    .finally(() => {
                      mutatingRef.current = false;
                    });
                }}
                onRemove={() => {
                  if (isMutating || mutatingRef.current) return;
                  setActionError(null);
                  mutatingRef.current = true;
                  void removeMutation
                    .mutateAsync(item.productId)
                    .then(() => {
                      toast.success('Item removed from cart.');
                    })
                    .catch((err) => {
                      const msg = getFeedbackErrorMessage(err, 'Failed to remove item.');
                      setActionError(msg);
                      toast.error(msg);
                    })
                    .finally(() => {
                      mutatingRef.current = false;
                    });
                }}
              />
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

            <PrimaryButton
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
      <AppHeader
        title="Cart"
        subtitle={
          draftItems.length > 0
            ? `${draftItems.reduce((sum, i) => sum + i.quantity, 0)} items in your bag`
            : undefined
        }
        rightAction={
          draftItems.length > 0 ? (
            <Button label="Clear" variant="ghost" size="sm" onPress={confirmClear} />
          ) : undefined
        }
      />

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
            const unavailable = Boolean(product && (!product.isAvailable || product.stock <= 0));

            return (
              <CartItemCard
                key={draft.productId}
                name={product?.name ?? 'Bakery Item'}
                imageUri={
                  product
                    ? resolveMobileImageUrl(product.images[0], product.imagePaths[0])
                    : null
                }
                unitPriceInPaise={product?.priceInPaise}
                lineTotalInPaise={product ? product.priceInPaise * draft.quantity : undefined}
                quantity={draft.quantity}
                maxQuantity={MAX_CART_ITEM_QUANTITY}
                unavailable={unavailable}
                onDecrement={() => {
                  const nextQty = draft.quantity - 1;
                  updateDraftQuantity(draft.productId, nextQty);
                  toast.success(
                    nextQty < 1 ? 'Item removed from cart.' : 'Cart updated successfully.'
                  );
                }}
                onIncrement={() => {
                  updateDraftQuantity(draft.productId, draft.quantity + 1);
                  toast.success('Cart updated successfully.');
                }}
                onRemove={() => {
                  removeDraftItem(draft.productId);
                  toast.success('Item removed from cart.');
                }}
              />
            );
          })}

          <PriceBreakdownCard subtotalInPaise={guestSubtotal} isEstimated />

          <PrimaryButton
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
    width: ImageSizes.thumbnail,
    height: ImageSizes.thumbnail,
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
});
