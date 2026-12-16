import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  PrimaryButton,
  SecondaryButton,
} from '@/components/ui';
import {
  AddressFormModal,
  useAddressesQuery,
  useCreateAddressMutation,
  useDeleteAddressMutation,
  useUpdateAddressMutation,
  type Address,
  type AddressFormInput,
} from '@/features/addresses';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/uiStore';
import { Spacing, Typography, useAppTheme } from '@/theme';
import { getFeedbackErrorMessage } from '@/utils/feedbackError';

export default function AddressesScreen() {
  const { colors } = useAppTheme();
  const status = useAuthStore((s) => s.status);

  const addressesQuery = useAddressesQuery();
  const createMutation = useCreateAddressMutation();
  const updateMutation = useUpdateAddressMutation();
  const deleteMutation = useDeleteAddressMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  function openAddModal() {
    setEditingAddress(null);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(address: Address) {
    setEditingAddress(address);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSubmit(input: AddressFormInput) {
    if (createMutation.isPending || updateMutation.isPending) return;
    setFormError(null);
    try {
      if (editingAddress) {
        await updateMutation.mutateAsync({ id: editingAddress.id, updates: input });
      } else {
        await createMutation.mutateAsync(input);
      }
      setModalOpen(false);
      toast.success('Address saved successfully.');
    } catch (error) {
      const msg = getFeedbackErrorMessage(error, 'Failed to save address.');
      setFormError(msg);
      toast.error(msg);
    }
  }

  function handleDelete(address: Address) {
    Alert.alert(
      'Delete Address',
      `Remove "${address.label}" (${address.line1})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void deleteMutation
              .mutateAsync(address.id)
              .then(() => {
                toast.success('Address removed.');
              })
              .catch((err) => {
                toast.error(getFeedbackErrorMessage(err, 'Failed to remove address.'));
              });
          },
        },
      ]
    );
  }

  return (
    <ScreenContainer scroll edges={['bottom']}>
      {status !== 'authenticated' ? (
        <AuthGuardNotice
          title="Sign in to manage addresses"
          description="Save and manage your delivery addresses for faster checkout."
        />
      ) : addressesQuery.isLoading ? (
        <LoadingState fullScreen message="Loading saved addresses..." />
      ) : addressesQuery.isError ? (
        <ErrorState
          title="Could not load addresses"
          message={addressesQuery.error.message}
          onRetry={() => addressesQuery.refetch()}
        />
      ) : (
        <View style={styles.container}>
          <PrimaryButton label="+ Add New Address" fullWidth onPress={openAddModal} />

          {!addressesQuery.data?.length ? (
            <Card variant="outlined">
              <EmptyState
                title="No saved addresses"
                description="Add a delivery address to proceed with checkout."
                actionLabel="Add Address"
                onAction={openAddModal}
              />
            </Card>
          ) : (
            addressesQuery.data.map((addr) => (
              <Card
                key={addr.id}
                variant={addr.isDefault ? 'elevated' : 'outlined'}
                style={[
                  styles.addressCard,
                  addr.isDefault && { borderWidth: 1.5, borderColor: colors.primary },
                ]}>
                <View style={styles.topRow}>
                  <Text style={[Typography.h3, { color: colors.text }]}>{addr.label}</Text>
                  {addr.isDefault ? <Badge label="DEFAULT" tone="primary" size="sm" /> : null}
                </View>

                <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                  {addr.recipientName} • {addr.phone}
                </Text>
                <Text style={[Typography.body, { color: colors.textSecondary }]}>
                  {addr.line1}
                  {addr.line2 ? `, ${addr.line2}` : ''}
                  {`\n${addr.city}, ${addr.state} ${addr.postalCode}`}
                </Text>
                {addr.deliveryInstructions ? (
                  <Text style={[Typography.caption, { color: colors.textMuted }]}>
                    Note: {addr.deliveryInstructions}
                  </Text>
                ) : null}

                <View style={styles.actions}>
                  {!addr.isDefault ? (
                    <SecondaryButton
                      label="Set Default"
                      size="sm"
                      loading={updateMutation.isPending}
                      onPress={() => {
                        void updateMutation
                          .mutateAsync({
                            id: addr.id,
                            updates: { isDefault: true },
                          })
                          .then(() => {
                            toast.success('Default address updated.');
                          })
                          .catch((err) => {
                            toast.error(
                              getFeedbackErrorMessage(err, 'Failed to update default address.')
                            );
                          });
                      }}
                    />
                  ) : null}
                  <Button
                    label="Edit"
                    variant="outline"
                    size="sm"
                    onPress={() => openEditModal(addr)}
                  />
                  <Button
                    label="Delete"
                    variant="ghost"
                    size="sm"
                    onPress={() => handleDelete(addr)}
                  />
                </View>
              </Card>
            ))
          )}
        </View>
      )}

      {modalOpen ? (
        <AddressFormModal
          key={editingAddress?.id ?? 'new'}
          visible={modalOpen}
          initialAddress={editingAddress}
          submitting={createMutation.isPending || updateMutation.isPending}
          serverError={formError}
          onClose={() => setModalOpen(false)}
          onSubmit={handleSubmit}
        />
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  addressCard: {
    gap: Spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
});
