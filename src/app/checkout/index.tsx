import { useUser } from '@clerk/expo';
import { router } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui';
import {
  AddressFormModal,
  useAddressesQuery,
  useCreateAddressMutation,
  type AddressFormInput,
} from '@/features/addresses';
import { useServerCartQuery } from '@/features/cart';
import {
  useCreateOrderMutation,
  useOrderQuoteQuery,
  type CreatedOrder,
  type PaymentMethod,
} from '@/features/checkout';
import { PriceBreakdownCard } from '@/features/checkout/components/PriceBreakdownCard';
import { useAuthStore } from '@/stores/authStore';
import { Radii, Spacing, Typography, useAppTheme } from '@/theme';
import { formatPaiseToInr } from '@/utils/formatCurrency';

function createIdempotencyKey(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `android-${Date.now()}-${rand}`;
}

export default function CheckoutScreen() {
  const { colors } = useAppTheme();
  const authStatus = useAuthStore((s) => s.status);
  const { user } = useUser();

  const cartQuery = useServerCartQuery();
  const addressesQuery = useAddressesQuery();
  const createAddressMutation = useCreateAddressMutation();
  const createOrderMutation = useCreateOrderMutation();

  const [manualAddressId, setManualAddressId] = useState<string | undefined>(undefined);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay_online');
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [addressFormError, setAddressFormError] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);

  const idempotencyKeyRef = useRef<string>(createIdempotencyKey());

  const addresses = useMemo(() => addressesQuery.data ?? [], [addressesQuery.data]);
  const selectedAddress = useMemo(() => {
    if (!addresses.length) return undefined;
    if (manualAddressId) {
      const match = addresses.find((a) => a.id === manualAddressId);
      if (match) return match;
    }
    return addresses.find((a) => a.isDefault) ?? addresses[0];
  }, [addresses, manualAddressId]);

  const cartItems = cartQuery.data?.items;
  const quoteItems = useMemo(() => {
    if (!cartItems) return [];
    return cartItems.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }));
  }, [cartItems]);

  const quoteQuery = useOrderQuoteQuery(quoteItems, selectedAddress?.id);

  async function handleAddAddress(input: AddressFormInput) {
    setAddressFormError(null);
    try {
      const created = await createAddressMutation.mutateAsync(input);
      setManualAddressId(created.id);
      setAddressModalOpen(false);
    } catch (err) {
      setAddressFormError(
        err instanceof Error ? err.message : 'Could not save delivery address.'
      );
    }
  }

  async function handlePrepareOrder() {
    if (!selectedAddress || !quoteItems.length || createOrderMutation.isPending) {
      return;
    }
    setCheckoutError(null);

    try {
      const result = await createOrderMutation.mutateAsync({
        items: quoteItems,
        addressId: selectedAddress.id,
        customerName: user?.fullName || selectedAddress.recipientName,
        customerEmail: user?.primaryEmailAddress?.emailAddress,
        customerPhone: selectedAddress.phone,
        idempotencyKey: idempotencyKeyRef.current,
        platform: 'android',
      });
      setCreatedOrder(result.order);
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Unable to prepare order. Please try again.'
      );
    }
  }

  if (authStatus !== 'authenticated') {
    return (
      <ScreenContainer scroll edges={['bottom']}>
        <AuthGuardNotice
          title="Sign in to checkout"
          description="Authentication is required to review your server-verified quote and place an order."
        />
      </ScreenContainer>
    );
  }

  if (cartQuery.isLoading || addressesQuery.isLoading) {
    return (
      <ScreenContainer edges={['bottom']}>
        <LoadingState fullScreen message="Preparing checkout..." />
      </ScreenContainer>
    );
  }

  if (cartQuery.isError) {
    return (
      <ScreenContainer scroll edges={['bottom']}>
        <ErrorState
          title="Could not load cart"
          message={cartQuery.error.message}
          onRetry={() => cartQuery.refetch()}
        />
      </ScreenContainer>
    );
  }

  if (!cartItems?.length && !createdOrder) {
    return (
      <ScreenContainer scroll edges={['bottom']}>
        <Card variant="outlined">
          <EmptyState
            title="Your cart is empty"
            description="Add items to your cart before checking out."
            actionLabel="Browse Products"
            onAction={() => router.replace('/(tabs)/products')}
          />
        </Card>
      </ScreenContainer>
    );
  }

  if (createdOrder) {
    return (
      <ScreenContainer scroll edges={['bottom']}>
        <Card variant="elevated" style={styles.sectionCard}>
          <Text style={[Typography.label, { color: colors.success }]}>
            ORDER PREPARED
          </Text>
          <Text style={[Typography.h1, { color: colors.text }]}>
            {createdOrder.orderNumber}
          </Text>
          <Text style={[Typography.body, { color: colors.textSecondary }]}>
            Your order has been created on the server with verified pricing. Razorpay payment
            checkout will be connected in the next phase.
          </Text>

          <View style={styles.summaryRow}>
            <Text style={[Typography.body, { color: colors.textSecondary }]}>
              Verified Total
            </Text>
            <Text style={[Typography.h2, { color: colors.primary }]}>
              {formatPaiseToInr(createdOrder.totalInPaise)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[Typography.body, { color: colors.textSecondary }]}>Status</Text>
            <Text style={[Typography.mono, { color: colors.text }]}>
              {createdOrder.orderStatus} ({createdOrder.paymentStatus})
            </Text>
          </View>

          <Button
            label="Back to Home"
            fullWidth
            onPress={() => router.replace('/(tabs)')}
          />
        </Card>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scroll edges={['bottom']}>
      {/* Delivery Address Selection */}
      <Card variant="outlined" style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={[Typography.label, { color: colors.textMuted }]}>
            DELIVERY ADDRESS
          </Text>
          <Button
            label="+ New"
            variant="ghost"
            size="sm"
            onPress={() => {
              setAddressFormError(null);
              setAddressModalOpen(true);
            }}
          />
        </View>

        {addresses.length === 0 ? (
          <EmptyState
            title="No delivery address"
            description="Add a delivery address to calculate your final order summary."
            actionLabel="Add Address"
            onAction={() => setAddressModalOpen(true)}
          />
        ) : (
          <View style={styles.optionList}>
            {addresses.map((addr) => {
              const isSelected = selectedAddress?.id === addr.id;
              return (
                <Pressable
                  key={addr.id}
                  onPress={() => setManualAddressId(addr.id)}
                  style={[
                    styles.optionCard,
                    {
                      borderColor: isSelected ? colors.primary : colors.border,
                      backgroundColor: isSelected ? colors.accentSoft : colors.surface,
                    },
                  ]}>
                  <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                    {addr.label} • {addr.recipientName}
                  </Text>
                  <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state}{' '}
                    {addr.postalCode}
                  </Text>
                  <Text style={[Typography.caption, { color: colors.textMuted }]}>
                    Phone: {addr.phone}
                  </Text>
                  {addr.deliveryInstructions ? (
                    <Text style={[Typography.caption, { color: colors.textMuted }]}>
                      Instructions: {addr.deliveryInstructions}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        )}
      </Card>

      {/* Order Summary (Server Quote) */}
      <Card variant="outlined" style={styles.sectionCard}>
        <Text style={[Typography.label, { color: colors.textMuted }]}>ORDER SUMMARY</Text>
        {quoteQuery.isLoading ? (
          <LoadingState message="Calculating server-verified prices..." />
        ) : quoteQuery.isError ? (
          <ErrorState
            title="Cart needs attention"
            message={quoteQuery.error.message}
            onRetry={() => quoteQuery.refetch()}
          />
        ) : (
          <View style={styles.itemsList}>
            {quoteQuery.data?.items.map((item) => (
              <View key={item.productId} style={styles.summaryRow}>
                <Text style={[Typography.body, styles.itemName, { color: colors.text }]}>
                  {item.quantity}x {item.name}
                </Text>
                <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                  {formatPaiseToInr(item.lineTotalInPaise)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </Card>

      {/* Payment Method Selection */}
      <Card variant="outlined" style={styles.sectionCard}>
        <Text style={[Typography.label, { color: colors.textMuted }]}>PAYMENT METHOD</Text>
        <Pressable
          onPress={() => setPaymentMethod('razorpay_online')}
          style={[
            styles.optionCard,
            {
              borderColor:
                paymentMethod === 'razorpay_online' ? colors.primary : colors.border,
              backgroundColor:
                paymentMethod === 'razorpay_online' ? colors.accentSoft : colors.surface,
            },
          ]}>
          <Text style={[Typography.bodyMedium, { color: colors.text }]}>
            Razorpay Online (UPI / Card / NetBanking)
          </Text>
          <Text style={[Typography.caption, { color: colors.textSecondary }]}>
            Secure payment gateway integration ready in the next phase.
          </Text>
        </Pressable>
      </Card>

      {/* Final Price Preview */}
      {quoteQuery.data ? (
        <PriceBreakdownCard
          subtotalInPaise={quoteQuery.data.subtotalInPaise}
          discountInPaise={quoteQuery.data.discountInPaise}
          deliveryFeeInPaise={quoteQuery.data.deliveryFeeInPaise}
          totalInPaise={quoteQuery.data.totalInPaise}
        />
      ) : null}

      {checkoutError ? (
        <Text style={[Typography.caption, { color: colors.error }]}>{checkoutError}</Text>
      ) : null}

      <Button
        label={
          quoteQuery.data
            ? `Place Order • ${formatPaiseToInr(quoteQuery.data.totalInPaise)}`
            : 'Place Order'
        }
        loading={createOrderMutation.isPending}
        disabled={
          !selectedAddress ||
          quoteQuery.isLoading ||
          quoteQuery.isError ||
          !quoteQuery.data
        }
        fullWidth
        onPress={handlePrepareOrder}
      />

      {addressModalOpen ? (
        <AddressFormModal
          visible={addressModalOpen}
          submitting={createAddressMutation.isPending}
          serverError={addressFormError}
          onClose={() => setAddressModalOpen(false)}
          onSubmit={handleAddAddress}
        />
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    gap: Spacing.sm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionList: {
    gap: Spacing.sm,
  },
  optionCard: {
    borderWidth: 1.5,
    borderRadius: Radii.md,
    padding: Spacing.md,
    gap: 2,
  },
  itemsList: {
    gap: Spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  itemName: {
    flex: 1,
  },
});
