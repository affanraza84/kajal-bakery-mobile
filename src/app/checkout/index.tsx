import { useUser } from '@clerk/expo';
import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import {
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
} from '@/components/ui';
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
import { fetchOrderById, type Order } from '@/features/orders';
import {
  normalizeRazorpaySdkError,
  openNativeRazorpayCheckout,
  useCreateRazorpayOrderMutation,
  useVerifyPaymentMutation,
  type VerifyRazorpayPaymentInput,
} from '@/features/payments';
import { ApiClientError } from '@/services/api';
import { presentLocalOrderNotification } from '@/services/notifications';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/uiStore';
import { IconSizes, Radii, Spacing, Typography, useAppTheme } from '@/theme';
import { getFeedbackErrorMessage } from '@/utils/feedbackError';
import { formatPaiseToInr } from '@/utils/formatCurrency';

function createIdempotencyKey(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `android-${Date.now()}-${rand}`;
}

type CheckoutStage =
  | 'review'
  | 'processing_payment'
  | 'verifying_payment'
  | 'verification_pending'
  | 'payment_failed'
  | 'confirmed';

export default function CheckoutScreen() {
  const { colors } = useAppTheme();
  const authStatus = useAuthStore((s) => s.status);
  const { user } = useUser();
  const queryClient = useQueryClient();

  const cartQuery = useServerCartQuery();
  const addressesQuery = useAddressesQuery();
  const createAddressMutation = useCreateAddressMutation();
  const createOrderMutation = useCreateOrderMutation();
  const createRzpOrderMutation = useCreateRazorpayOrderMutation();
  const verifyPaymentMutation = useVerifyPaymentMutation();

  const [manualAddressId, setManualAddressId] = useState<string | undefined>(undefined);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('razorpay_upi');
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [addressFormError, setAddressFormError] = useState<string | null>(null);

  const [stage, setStage] = useState<CheckoutStage>('review');
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<CreatedOrder | null>(null);
  const [verifiedOrder, setVerifiedOrder] = useState<Order | null>(null);
  const [pendingVerifyPayload, setPendingVerifyPayload] =
    useState<VerifyRazorpayPaymentInput | null>(null);

  const idempotencyKeyRef = useRef<string>(createIdempotencyKey());
  const isPayingRef = useRef(false);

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
    if (createAddressMutation.isPending) return;
    setAddressFormError(null);
    try {
      const created = await createAddressMutation.mutateAsync(input);
      setManualAddressId(created.id);
      setAddressModalOpen(false);
      toast.success('Address saved successfully.');
    } catch (err) {
      const msg = getFeedbackErrorMessage(err, 'Could not save delivery address.');
      setAddressFormError(msg);
      toast.error(msg);
    }
  }

  async function verifyAndFetchOrder(
    orderId: string,
    payload: VerifyRazorpayPaymentInput
  ) {
    setStage('verifying_payment');
    setCheckoutError(null);

    try {
      await verifyPaymentMutation.mutateAsync(payload);
      const confirmed = await fetchOrderById(orderId);
      setVerifiedOrder(confirmed);
      setPendingVerifyPayload(null);
      setStage('confirmed');
      toast.success('Your order has been placed successfully.');
      void presentLocalOrderNotification({
        title: `Order ${confirmed.orderNumber} Confirmed`,
        body: `Payment of ${formatPaiseToInr(confirmed.totalInPaise)} received. We are preparing your treats!`,
      });
    } catch (err) {
      // Network interruption or timeout during verification: keep payload so user can retry safely
      if (err instanceof ApiClientError && (err.isNetworkError || err.isTimeout)) {
        setPendingVerifyPayload(payload);
        const msg =
          'Payment succeeded, but server confirmation is delayed. Tap "Retry Verification" or "Check Order Status".';
        setCheckoutError(msg);
        toast.warning(msg);
        setStage('verification_pending');
        return;
      }

      const msg = getFeedbackErrorMessage(err, 'Payment verification failed.');
      setCheckoutError(msg);
      toast.error(msg);
      setStage('payment_failed');
    }
  }

  async function handlePayAndPlaceOrder() {
    if (!selectedAddress) {
      toast.warning('Please select a delivery address.');
      return;
    }
    if (
      isPayingRef.current ||
      stage === 'processing_payment' ||
      stage === 'verifying_payment'
    ) {
      return;
    }
    isPayingRef.current = true;
    setCheckoutError(null);
    setStage('processing_payment');

    try {
      // 1. Create or reuse persistent server-calculated Order (idempotent)
      let order = activeOrder;
      if (!order) {
        if (!quoteItems.length) {
          setStage('review');
          return;
        }
        const created = await createOrderMutation.mutateAsync({
          items: quoteItems,
          addressId: selectedAddress.id,
          customerName: user?.fullName || selectedAddress.recipientName,
          customerEmail: user?.primaryEmailAddress?.emailAddress,
          customerPhone: selectedAddress.phone,
          idempotencyKey: idempotencyKeyRef.current,
          platform: 'android',
        });
        order = created.order;
        setActiveOrder(order);
        void queryClient.invalidateQueries({ queryKey: ['orders'] });
      }

      // 2. Create or reuse Razorpay Payment Order on backend
      const rzpOrder = await createRzpOrderMutation.mutateAsync(order.id);

      // 3. Open native Razorpay Checkout
      const sdkResponse = await openNativeRazorpayCheckout({
        key: rzpOrder.keyId,
        amount: rzpOrder.amountInPaise,
        currency: rzpOrder.currency,
        order_id: rzpOrder.razorpayOrderId,
        name: 'Kajal Bakery',
        description: `Order ${rzpOrder.orderNumber}`,
        ...(paymentMethod === 'razorpay_upi'
          ? {
              method: 'upi' as const,
              config: {
                display: {
                  blocks: {
                    upi: {
                      name: 'Pay via UPI',
                      instruments: [{ method: 'upi' }],
                    },
                  },
                  sequence: ['block.upi'],
                  preferences: { show_default_blocks: true },
                },
              },
            }
          : {}),
        prefill: {
          name: user?.fullName || selectedAddress.recipientName,
          email: user?.primaryEmailAddress?.emailAddress || undefined,
          contact: selectedAddress.phone,
          ...(paymentMethod === 'razorpay_upi' ? { method: 'upi' as const } : {}),
        },
        theme: { color: colors.primary },
      });

      // 4. Verify signature on backend — never trust SDK callback alone
      await verifyAndFetchOrder(order.id, sdkResponse);
    } catch (err) {
      let msg: string;
      if (err instanceof ApiClientError || (err instanceof Error && !('code' in err))) {
        msg = getFeedbackErrorMessage(err);
      } else {
        const normalized = normalizeRazorpaySdkError(err);
        msg = normalized.message;
      }
      setCheckoutError(msg);
      toast.error(msg);
      setStage('payment_failed');
    } finally {
      isPayingRef.current = false;
    }
  }

  async function handleCheckOrderStatus() {
    if (!activeOrder) return;
    setCheckoutError(null);
    try {
      const latest = await fetchOrderById(activeOrder.id);
      if (latest.paymentStatus === 'PAID') {
        setVerifiedOrder(latest);
        setPendingVerifyPayload(null);
        setStage('confirmed');
        return;
      }
      setCheckoutError(`Current payment status: ${latest.paymentStatus}`);
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Unable to check order status right now.'
      );
    }
  }

  if (authStatus !== 'authenticated') {
    return (
      <ScreenContainer scroll edges={['bottom']}>
        <AuthGuardNotice
          title="Sign in to checkout"
          description="Authentication is required to complete checkout and pay securely."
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

  if (stage === 'verifying_payment') {
    return (
      <ScreenContainer edges={['bottom']}>
        <LoadingState fullScreen message="Verifying payment with server..." />
      </ScreenContainer>
    );
  }

  if (stage === 'confirmed' && verifiedOrder) {
    return (
      <ScreenContainer scroll edges={['bottom']}>
        <Card variant="elevated" style={styles.sectionCard}>
          <View style={styles.confirmedHeader}>
            <View style={[styles.confirmedIcon, { backgroundColor: colors.successSoft }]}>
              <SymbolView
                name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
                tintColor={colors.success}
                size={IconSizes.xl}
              />
            </View>
            <Badge label="PAYMENT CONFIRMED" tone="success" />
          </View>
          <Text style={[Typography.h1, { color: colors.text }]}>
            {verifiedOrder.orderNumber}
          </Text>
          <Text style={[Typography.body, { color: colors.textSecondary }]}>
            Thank you for ordering from Kajal Bakery! Your payment has been verified and your
            order is now {verifiedOrder.orderStatus.toLowerCase()}.
          </Text>

          <Divider spacing="sm" />

          <View style={styles.summaryRow}>
            <Text style={[Typography.body, { color: colors.textSecondary }]}>Amount Paid</Text>
            <Text style={[Typography.h2, { color: colors.primary }]}>
              {formatPaiseToInr(verifiedOrder.totalInPaise)}
            </Text>
          </View>

          <PrimaryButton
            label="View Order Details"
            fullWidth
            onPress={() =>
              router.replace({ pathname: '/orders/[id]', params: { id: verifiedOrder.id } })
            }
          />
          <Button
            label="Continue Shopping"
            variant="outline"
            fullWidth
            onPress={() => router.replace('/(tabs)')}
          />
        </Card>
      </ScreenContainer>
    );
  }

  if (stage === 'verification_pending' && activeOrder) {
    return (
      <ScreenContainer scroll edges={['bottom']}>
        <Card variant="elevated" style={styles.sectionCard}>
          <Text style={[Typography.label, { color: colors.warning }]}>
            VERIFICATION PENDING
          </Text>
          <Text style={[Typography.h2, { color: colors.text }]}>
            {activeOrder.orderNumber}
          </Text>
          <Text style={[Typography.body, { color: colors.textSecondary }]}>
            {checkoutError}
          </Text>
          {pendingVerifyPayload ? (
            <Button
              label="Retry Verification"
              fullWidth
              onPress={() =>
                void verifyAndFetchOrder(activeOrder.id, pendingVerifyPayload)
              }
            />
          ) : null}
          <Button
            label="Check Order Status"
            variant="outline"
            fullWidth
            onPress={handleCheckOrderStatus}
          />
        </Card>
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

  if (!cartItems?.length && !activeOrder) {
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
            disabled={Boolean(activeOrder)}
            onPress={() => {
              setAddressFormError(null);
              setAddressModalOpen(true);
            }}
          />
        </View>

        {addressesQuery.isError ? (
          <ErrorState
            title="Could not load addresses"
            message={addressesQuery.error.message}
            onRetry={() => addressesQuery.refetch()}
          />
        ) : addresses.length === 0 ? (
          <EmptyState
            title="No delivery address"
            description="Add a delivery address to proceed with payment."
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
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected, disabled: Boolean(activeOrder) }}
                  accessibilityLabel={`${addr.label} address for ${addr.recipientName}`}
                  disabled={Boolean(activeOrder)}
                  onPress={() => setManualAddressId(addr.id)}
                  style={[
                    styles.optionCard,
                    {
                      borderColor: isSelected ? colors.primary : colors.border,
                      backgroundColor: isSelected ? colors.accentSoft : colors.surface,
                    },
                  ]}>
                  <View style={styles.optionHeader}>
                    <View style={styles.optionTitleRow}>
                      <SymbolView
                        name={{
                          ios: isSelected ? 'checkmark.circle.fill' : 'circle',
                          android: isSelected ? 'radio_button_checked' : 'radio_button_unchecked',
                          web: isSelected ? 'radio_button_checked' : 'radio_button_unchecked',
                        }}
                        tintColor={isSelected ? colors.primary : colors.textMuted}
                        size={IconSizes.md}
                      />
                      <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                        {addr.label} • {addr.recipientName}
                      </Text>
                    </View>
                    {addr.isDefault ? <Badge label="DEFAULT" tone="primary" size="sm" /> : null}
                  </View>
                  <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state}{' '}
                    {addr.postalCode}
                  </Text>
                  <Text style={[Typography.caption, { color: colors.textMuted }]}>
                    Phone: {addr.phone}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </Card>

      {/* Order Summary */}
      <Card variant="outlined" style={styles.sectionCard}>
        <Text style={[Typography.label, { color: colors.textMuted }]}>ORDER SUMMARY</Text>
        {activeOrder ? (
          <View style={styles.itemsList}>
            <Text style={[Typography.caption, { color: colors.primary }]}>
              Order {activeOrder.orderNumber} reserved — ready for payment
            </Text>
            {activeOrder.items.map((item) => (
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
        ) : quoteQuery.isLoading ? (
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

      {/* Payment Method */}
      <Card variant="outlined" style={styles.sectionCard}>
        <Text style={[Typography.label, { color: colors.textMuted }]}>PAYMENT METHOD</Text>
        <View style={styles.optionList}>
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected: paymentMethod === 'razorpay_upi' }}
            accessibilityLabel="Pay via UPI"
            onPress={() => setPaymentMethod('razorpay_upi')}
            style={[
              styles.optionCard,
              {
                borderColor:
                  paymentMethod === 'razorpay_upi' ? colors.primary : colors.border,
                backgroundColor:
                  paymentMethod === 'razorpay_upi' ? colors.accentSoft : colors.surface,
              },
            ]}>
            <View style={styles.optionTitleRow}>
              <SymbolView
                name={{
                  ios: paymentMethod === 'razorpay_upi' ? 'checkmark.circle.fill' : 'circle',
                  android:
                    paymentMethod === 'razorpay_upi'
                      ? 'radio_button_checked'
                      : 'radio_button_unchecked',
                  web:
                    paymentMethod === 'razorpay_upi'
                      ? 'radio_button_checked'
                      : 'radio_button_unchecked',
                }}
                tintColor={
                  paymentMethod === 'razorpay_upi' ? colors.primary : colors.textMuted
                }
                size={IconSizes.md}
              />
              <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                UPI (GPay, PhonePe, Paytm, UPI ID)
              </Text>
            </View>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              Instant payment via UPI apps or UPI ID.
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ selected: paymentMethod === 'razorpay_all' }}
            accessibilityLabel="Pay via Cards, NetBanking or Wallets"
            onPress={() => setPaymentMethod('razorpay_all')}
            style={[
              styles.optionCard,
              {
                borderColor:
                  paymentMethod === 'razorpay_all' ? colors.primary : colors.border,
                backgroundColor:
                  paymentMethod === 'razorpay_all' ? colors.accentSoft : colors.surface,
              },
            ]}>
            <View style={styles.optionTitleRow}>
              <SymbolView
                name={{
                  ios: paymentMethod === 'razorpay_all' ? 'checkmark.circle.fill' : 'circle',
                  android:
                    paymentMethod === 'razorpay_all'
                      ? 'radio_button_checked'
                      : 'radio_button_unchecked',
                  web:
                    paymentMethod === 'razorpay_all'
                      ? 'radio_button_checked'
                      : 'radio_button_unchecked',
                }}
                tintColor={
                  paymentMethod === 'razorpay_all' ? colors.primary : colors.textMuted
                }
                size={IconSizes.md}
              />
              <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                Cards, NetBanking &amp; Wallets
              </Text>
            </View>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              Credit/debit cards, netbanking, or wallets via Razorpay.
            </Text>
          </Pressable>
        </View>
      </Card>

      {/* Final Price Preview */}
      {activeOrder ? (
        <PriceBreakdownCard
          subtotalInPaise={activeOrder.subtotalInPaise}
          discountInPaise={activeOrder.discountInPaise}
          deliveryFeeInPaise={activeOrder.deliveryFeeInPaise}
          totalInPaise={activeOrder.totalInPaise}
        />
      ) : quoteQuery.data ? (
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

      <PrimaryButton
        label={
          activeOrder
            ? `Retry Payment • ${formatPaiseToInr(activeOrder.totalInPaise)}`
            : quoteQuery.data
              ? `Pay & Place Order • ${formatPaiseToInr(quoteQuery.data.totalInPaise)}`
              : 'Pay & Place Order'
        }
        loading={stage === 'processing_payment'}
        disabled={
          stage === 'processing_payment' ||
          (!activeOrder && (quoteQuery.isLoading || quoteQuery.isError || !quoteQuery.data))
        }
        fullWidth
        onPress={handlePayAndPlaceOrder}
      />

      {activeOrder ? (
        <Button
          label="View Order Status"
          variant="outline"
          fullWidth
          onPress={() =>
            router.push({ pathname: '/orders/[id]', params: { id: activeOrder.id } })
          }
        />
      ) : null}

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
    gap: 4,
  },
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  optionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  confirmedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  confirmedIcon: {
    width: 48,
    height: 48,
    borderRadius: Radii.full,
    alignItems: 'center',
    justifyContent: 'center',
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
