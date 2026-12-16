import { useUser } from '@clerk/expo';
import React, { useState } from 'react';
import { RefreshControl, StyleSheet, Text, View } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, EmptyState, ErrorState, Input, LoadingState } from '@/components/ui';
import {
  useCreateCustomOrderMutation,
  useCustomOrdersQuery,
  validateCustomOrderInput,
  type CreateCustomOrderInput,
  type CustomOrderFieldErrors,
} from '@/features/custom-orders';
import { OrderStatusBadge } from '@/features/orders/components/OrderStatusBadge';
import { FilterChip } from '@/features/products/components';
import { useCustomerProfileQuery } from '@/features/profile';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/uiStore';
import { Spacing, Typography, useAppTheme } from '@/theme';
import { getFeedbackErrorMessage } from '@/utils/feedbackError';

const WEIGHT_OPTIONS = ['0.5 kg', '1 kg', '1.5 kg', '2 kg', '3 kg'];

export default function CustomOrdersScreen() {
  const { colors } = useAppTheme();
  const status = useAuthStore((s) => s.status);
  const { user } = useUser();

  const profileQuery = useCustomerProfileQuery();
  const customOrdersQuery = useCustomOrdersQuery();
  const createMutation = useCreateCustomOrderMutation();

  const [showForm, setShowForm] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [cakeType, setCakeType] = useState('Eggless Custom Cake');
  const [occasion, setOccasion] = useState('');
  const [requestedSize, setRequestedSize] = useState('1 kg');
  const [flavor, setFlavor] = useState('');
  const [messageOnCake, setMessageOnCake] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [designDescription, setDesignDescription] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [fieldErrors, setFieldErrors] = useState<CustomOrderFieldErrors>({});
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  function openForm() {
    setCustomerName(profileQuery.data?.name || user?.fullName || '');
    setCustomerPhone(profileQuery.data?.phone || '');
    setCustomerEmail(
      profileQuery.data?.email || user?.primaryEmailAddress?.emailAddress || ''
    );
    setFieldErrors({});
    setSubmitMessage(null);
    setShowForm(true);
  }

  async function handleSubmit() {
    if (createMutation.isPending) return;
    setSubmitMessage(null);
    const payload: CreateCustomOrderInput = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim() || undefined,
      cakeType: cakeType.trim() || 'Eggless Custom Cake',
      occasion: occasion.trim(),
      requestedSize,
      flavor: flavor.trim(),
      designDescription: designDescription.trim() || undefined,
      referenceImageUrls: referenceUrl.trim() ? [referenceUrl.trim()] : [],
      messageOnCake: messageOnCake.trim() || undefined,
      deliveryDate: deliveryDate.trim(),
    };

    const errors = validateCustomOrderInput(payload);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      await createMutation.mutateAsync(payload);
      setShowForm(false);
      setOccasion('');
      setFlavor('');
      setMessageOnCake('');
      setDeliveryDate('');
      setDesignDescription('');
      setReferenceUrl('');
      setSubmitMessage('Custom cake request submitted! Our bakery team will review it.');
      toast.success('Custom cake request submitted!');
    } catch (err) {
      const msg = getFeedbackErrorMessage(err, 'Could not submit custom cake request.');
      setSubmitMessage(msg);
      toast.error(msg);
    }
  }

  return (
    <ScreenContainer
      scroll
      keyboardAvoiding
      edges={['bottom']}
      refreshControl={
        <RefreshControl
          refreshing={customOrdersQuery.isRefetching}
          onRefresh={() => {
            void customOrdersQuery.refetch();
          }}
          tintColor={colors.primary}
        />
      }>

      {status !== 'authenticated' ? (
        <AuthGuardNotice
          title="Sign in for custom cake orders"
          description="Submit custom celebration cake requests and track quotes from our bakery team."
        />
      ) : (
        <View style={styles.container}>
          <Button
            label={showForm ? 'Close Request Form' : '+ Request Custom Cake'}
            variant={showForm ? 'outline' : 'primary'}
            fullWidth
            onPress={() => (showForm ? setShowForm(false) : openForm())}
          />

          {submitMessage ? (
            <Text
              style={[
                Typography.caption,
                {
                  color: createMutation.isError ? colors.error : colors.success,
                },
              ]}>
              {submitMessage}
            </Text>
          ) : null}

          {showForm ? (
            <Card variant="elevated" style={styles.formCard}>
              <Text style={[Typography.h3, { color: colors.text }]}>
                Custom Cake Request
              </Text>

              <Input
                label="Your Name"
                value={customerName}
                onChangeText={setCustomerName}
                placeholder="Aarav Sharma"
                error={fieldErrors.customerName}
              />
              <Input
                label="Phone Number"
                value={customerPhone}
                onChangeText={setCustomerPhone}
                keyboardType="phone-pad"
                placeholder="+91 9876543210"
                error={fieldErrors.customerPhone}
              />
              <Input
                label="Email (Optional)"
                value={customerEmail}
                onChangeText={setCustomerEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="you@example.com"
                error={fieldErrors.customerEmail}
              />
              <Input
                label="Cake Type"
                value={cakeType}
                onChangeText={setCakeType}
                placeholder="Eggless Custom Cake"
              />
              <Input
                label="Occasion"
                value={occasion}
                onChangeText={setOccasion}
                placeholder="Birthday, Anniversary, Wedding"
                error={fieldErrors.occasion}
              />
              <Input
                label="Flavor"
                value={flavor}
                onChangeText={setFlavor}
                placeholder="Belgian Chocolate, Red Velvet"
                error={fieldErrors.flavor}
              />

              <Text style={[Typography.label, { color: colors.textSecondary }]}>
                WEIGHT / SIZE
              </Text>
              <View style={styles.weightRow}>
                {WEIGHT_OPTIONS.map((w) => (
                  <FilterChip
                    key={w}
                    label={w}
                    selected={requestedSize === w}
                    onPress={() => setRequestedSize(w)}
                  />
                ))}
              </View>

              <Input
                label="Required Delivery Date"
                value={deliveryDate}
                onChangeText={setDeliveryDate}
                placeholder="YYYY-MM-DD (e.g. 2026-12-25)"
                error={fieldErrors.deliveryDate}
              />
              <Input
                label="Message on Cake (Optional)"
                value={messageOnCake}
                onChangeText={setMessageOnCake}
                placeholder="Happy Birthday!"
              />
              <Input
                label="Design Instructions (Optional)"
                value={designDescription}
                onChangeText={setDesignDescription}
                multiline
                numberOfLines={3}
                placeholder="Colors, theme, tier details..."
              />
              <Input
                label="Reference Image URL (Optional)"
                value={referenceUrl}
                onChangeText={setReferenceUrl}
                autoCapitalize="none"
                placeholder="https://..."
                error={fieldErrors.referenceImageUrls}
              />

              <Button
                label="Submit Request"
                loading={createMutation.isPending}
                fullWidth
                onPress={handleSubmit}
              />
            </Card>
          ) : null}

          <Text style={[Typography.h2, { color: colors.text }]}>My Requests</Text>

          {customOrdersQuery.isLoading ? (
            <LoadingState message="Loading custom cake requests..." />
          ) : customOrdersQuery.isError ? (
            <ErrorState
              title="Could not load requests"
              message={customOrdersQuery.error.message}
              onRetry={() => customOrdersQuery.refetch()}
            />
          ) : !customOrdersQuery.data?.customOrders.length ? (
            <Card variant="outlined">
              <EmptyState
                title="No custom cake requests"
                description="Tap '+ Request Custom Cake' above to send us your dream cake design."
              />
            </Card>
          ) : (
            customOrdersQuery.data.customOrders.map((req) => (
              <Card key={req.id} variant="outlined" style={styles.requestCard}>
                <View style={styles.topRow}>
                  <Text style={[Typography.h3, { color: colors.text }]}>
                    {req.occasion} • {req.flavor}
                  </Text>
                  <OrderStatusBadge
                    label={req.status}
                    tone={
                      req.status === 'CONFIRMED'
                        ? 'success'
                        : req.status === 'CANCELLED'
                          ? 'error'
                          : 'warning'
                    }
                  />
                </View>
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  {req.cakeType} • {req.requestedSize} • Delivery: {req.deliveryDate}
                </Text>
                {req.designDescription ? (
                  <Text style={[Typography.body, { color: colors.textSecondary }]}>
                    {req.designDescription}
                  </Text>
                ) : null}
                {req.messageOnCake ? (
                  <Text style={[Typography.caption, { color: colors.textMuted }]}>
                    Cake message: &ldquo;{req.messageOnCake}&rdquo;
                  </Text>
                ) : null}
              </Card>
            ))
          )}
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  formCard: {
    gap: Spacing.md,
  },
  weightRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  requestCard: {
    gap: Spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
});
