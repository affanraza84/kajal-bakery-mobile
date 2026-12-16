import { useUser } from '@clerk/expo';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, ErrorState, LoadingState, PrimaryButton } from '@/components/ui';
import { useAddToCartMutation } from '@/features/cart';
import { PriceBreakdownCard } from '@/features/checkout/components/PriceBreakdownCard';
import { useOrderDetailQuery } from '@/features/orders';
import {
  getOrderTone,
  getPaymentTone,
  OrderStatusBadge,
} from '@/features/orders/components/OrderStatusBadge';
import { OrderStatusTimeline } from '@/features/orders/components/OrderStatusTimeline';
import {
  normalizeRazorpaySdkError,
  openNativeRazorpayCheckout,
  useCreateRazorpayOrderMutation,
  useVerifyPaymentMutation,
} from '@/features/payments';
import { ProductImage } from '@/features/products/components';
import { resolveMobileImageUrl } from '@/features/products/utils';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/uiStore';
import { Spacing, Typography, useAppTheme } from '@/theme';
import { getFeedbackErrorMessage } from '@/utils/feedbackError';
import { formatPaiseToInr } from '@/utils/formatCurrency';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const { user } = useUser();
  const status = useAuthStore((s) => s.status);

  const detailQuery = useOrderDetailQuery(id);
  const addToCartMutation = useAddToCartMutation();
  const createRzpOrderMutation = useCreateRazorpayOrderMutation();
  const verifyPaymentMutation = useVerifyPaymentMutation();

  const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
  const [reorderError, setReorderError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  const order = detailQuery.data;

  async function handleReorder() {
    if (!order || isReordering) return;
    setReorderError(null);
    setIsReordering(true);

    try {
      for (const item of order.items) {
        await addToCartMutation.mutateAsync({
          productId: item.productId,
          quantity: item.quantity,
        });
      }
      toast.success('Items added to cart.');
      router.push('/(tabs)/cart');
    } catch (err) {
      const msg = getFeedbackErrorMessage(err, 'Some items could not be added to cart.');
      setReorderError(msg);
      toast.error(msg);
    } finally {
      setIsReordering(false);
    }
  }

  async function handleRetryPayment() {
    if (!order || isPaying) return;
    setPaymentMessage(null);
    setIsPaying(true);

    try {
      const rzpOrder = await createRzpOrderMutation.mutateAsync(order.id);
      const sdkResponse = await openNativeRazorpayCheckout({
        key: rzpOrder.keyId,
        amount: rzpOrder.amountInPaise,
        currency: rzpOrder.currency,
        order_id: rzpOrder.razorpayOrderId,
        name: 'Kajal Bakery',
        description: `Order ${rzpOrder.orderNumber}`,
        prefill: {
          name: order.customerName || user?.fullName || undefined,
          email: order.customerEmail || user?.primaryEmailAddress?.emailAddress || undefined,
          contact: order.customerPhone || order.deliveryAddress?.phone || undefined,
        },
        theme: { color: colors.primary },
      });

      await verifyPaymentMutation.mutateAsync(sdkResponse);
      await detailQuery.refetch();
      setPaymentMessage('Payment verified successfully.');
      toast.success('Payment verified successfully.');
    } catch (err) {
      let msg: string;
      if (err instanceof Error && !('code' in err)) {
        msg = getFeedbackErrorMessage(err);
      } else {
        const normalized = normalizeRazorpaySdkError(err);
        msg = normalized.message;
      }
      setPaymentMessage(msg);
      toast.error(msg);
      void detailQuery.refetch();
    } finally {
      setIsPaying(false);
    }
  }

  return (
    <ScreenContainer
      scroll
      edges={['bottom']}
      refreshControl={
        <RefreshControl
          refreshing={detailQuery.isRefetching}
          onRefresh={() => {
            void detailQuery.refetch();
          }}
          tintColor={colors.primary}
        />
      }>

      {status !== 'authenticated' ? (
        <AuthGuardNotice
          title="Sign in to view order"
          description="Order details are private to your account."
        />
      ) : detailQuery.isLoading ? (
        <LoadingState fullScreen message="Loading order details..." />
      ) : detailQuery.isError ? (
        <ErrorState
          title="Could not load order"
          message={detailQuery.error.message}
          onRetry={() => detailQuery.refetch()}
        />
      ) : !order ? (
        <ErrorState
          title="Order not found"
          message="This order could not be found."
        />
      ) : (
        <View style={styles.content}>
          {/* Order Header */}
          <Card variant="elevated" style={styles.sectionCard}>
            <Text style={[Typography.h2, { color: colors.text }]}>{order.orderNumber}</Text>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              Placed on{' '}
              {new Date(order.createdAt).toLocaleString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
            <View style={styles.badges}>
              <OrderStatusBadge
                label={`Order: ${order.orderStatus}`}
                tone={getOrderTone(order.orderStatus)}
              />
              <OrderStatusBadge
                label={`Payment: ${order.paymentStatus}`}
                tone={getPaymentTone(order.paymentStatus)}
              />
            </View>
          </Card>

          {/* Complete Payment Action if unpaid */}
          {order.orderStatus !== 'CANCELLED' &&
          (order.paymentStatus === 'PENDING' ||
            order.paymentStatus === 'PAYMENT_INITIATED' ||
            order.paymentStatus === 'FAILED') ? (
            <Card variant="outlined" style={styles.sectionCard}>
              <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                Payment Required
              </Text>
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                Complete your Razorpay payment or tap refresh if you already paid.
              </Text>
              {paymentMessage ? (
                <Text style={[Typography.caption, { color: colors.error }]}>
                  {paymentMessage}
                </Text>
              ) : null}
              <PrimaryButton
                label={`Pay ${formatPaiseToInr(order.totalInPaise)}`}
                loading={isPaying}
                fullWidth
                onPress={handleRetryPayment}
              />
            </Card>
          ) : null}

          {/* Purchased Items */}
          <Card variant="outlined" style={styles.sectionCard}>
            <Text style={[Typography.label, { color: colors.textMuted }]}>ITEMS</Text>
            {order.items.map((item) => (
              <View key={item.productId} style={styles.itemRow}>
                <ProductImage
                  uri={resolveMobileImageUrl(item.image)}
                  style={styles.thumb}
                />
                <View style={styles.itemInfo}>
                  <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                    {item.name}
                  </Text>
                  <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                    {item.quantity} × {formatPaiseToInr(item.unitPriceInPaise)}
                  </Text>
                </View>
                <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                  {formatPaiseToInr(item.lineTotalInPaise)}
                </Text>
              </View>
            ))}
          </Card>

          {/* Delivery Address */}
          {order.deliveryAddress ? (
            <Card variant="outlined" style={styles.sectionCard}>
              <Text style={[Typography.label, { color: colors.textMuted }]}>
                DELIVERY ADDRESS
              </Text>
              {order.deliveryAddress.recipientName ? (
                <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                  {order.deliveryAddress.recipientName}
                  {order.deliveryAddress.phone ? ` • ${order.deliveryAddress.phone}` : ''}
                </Text>
              ) : null}
              <Text style={[Typography.body, { color: colors.textSecondary }]}>
                {order.deliveryAddress.line1}
                {order.deliveryAddress.line2 ? `, ${order.deliveryAddress.line2}` : ''}
                {`\n${order.deliveryAddress.city}, ${order.deliveryAddress.state} ${order.deliveryAddress.postalCode}`}
              </Text>
            </Card>
          ) : null}

          {/* Price Breakdown */}
          <PriceBreakdownCard
            subtotalInPaise={order.subtotalInPaise}
            discountInPaise={order.discountInPaise}
            deliveryFeeInPaise={order.deliveryFeeInPaise}
            totalInPaise={order.totalInPaise}
          />

          {/* Order Status Timeline */}
          <Card variant="outlined" style={styles.sectionCard}>
            <Text style={[Typography.label, { color: colors.textMuted }]}>
              ORDER TIMELINE
            </Text>
            <OrderStatusTimeline currentStatus={order.orderStatus} />
          </Card>

          {/* Reorder & Support Actions */}
          <Card variant="outlined" style={styles.sectionCard}>
            {reorderError ? (
              <Text style={[Typography.caption, { color: colors.error }]}>
                {reorderError}
              </Text>
            ) : null}
            <Button
              label="Reorder Items"
              variant="secondary"
              loading={isReordering}
              fullWidth
              onPress={handleReorder}
            />
            {order.orderStatus === 'PENDING' || order.orderStatus === 'PROCESSING' ? (
              <Button
                label="Need to Cancel? Contact Support"
                variant="ghost"
                size="sm"
                fullWidth
                onPress={() => router.push('/support')}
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
    gap: Spacing.md,
  },
  sectionCard: {
    gap: Spacing.sm,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    paddingTop: Spacing.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  thumb: {
    width: 52,
    height: 52,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
});
