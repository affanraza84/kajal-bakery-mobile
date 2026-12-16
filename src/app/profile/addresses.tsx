import React, { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, EmptyState, ErrorState, LoadingState } from '@/components/ui';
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
import { Radii, Spacing, Typography, useAppTheme } from '@/theme';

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
    setFormError(null);
    try {
      if (editingAddress) {
        await updateMutation.mutateAsync({ id: editingAddress.id, updates: input });
      } else {
        await createMutation.mutateAsync(input);
      }
      setModalOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Failed to save address.');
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
            void deleteMutation.mutateAsync(address.id);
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
          <Button label="+ Add New Address" fullWidth onPress={openAddModal} />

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
                  {addr.isDefault ? (
                    <View
                      style={[styles.defaultBadge, { backgroundColor: colors.accentSoft }]}>
                      <Text style={[Typography.label, { color: colors.primary }]}>
                        DEFAULT
                      </Text>
                    </View>
                  ) : null}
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
                    <Button
                      label="Set Default"
                      variant="secondary"
                      size="sm"
                      loading={updateMutation.isPending}
                      onPress={() => {
                        void updateMutation.mutateAsync({
                          id: addr.id,
                          updates: { isDefault: true },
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
  defaultBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radii.full,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingTop: Spacing.sm,
  },
});
