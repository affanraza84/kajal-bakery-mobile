import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import { BottomSheetModal, Button, Input } from '@/components/ui';
import { FilterChip } from '@/features/products/components';
import { Spacing, Typography, useAppTheme } from '@/theme';
import type { Address, AddressFormInput } from '../types';
import { validateAddressForm, type AddressFieldErrors } from '../validation';

const LABEL_OPTIONS = ['Home', 'Work', 'Other'];

export interface AddressFormModalProps {
  visible: boolean;
  initialAddress?: Address | null;
  submitting?: boolean;
  serverError?: string | null;
  onClose: () => void;
  onSubmit: (input: AddressFormInput) => Promise<void> | void;
}

export function AddressFormModal({
  visible,
  initialAddress,
  submitting = false,
  serverError,
  onClose,
  onSubmit,
}: AddressFormModalProps) {
  const { colors } = useAppTheme();

  const [label, setLabel] = useState(initialAddress?.label || 'Home');
  const [recipientName, setRecipientName] = useState(initialAddress?.recipientName || '');
  const [phone, setPhone] = useState(initialAddress?.phone || '');
  const [line1, setLine1] = useState(initialAddress?.line1 || '');
  const [line2, setLine2] = useState(initialAddress?.line2 || '');
  const [city, setCity] = useState(initialAddress?.city || '');
  const [state, setState] = useState(initialAddress?.state || '');
  const [postalCode, setPostalCode] = useState(initialAddress?.postalCode || '');
  const [deliveryInstructions, setDeliveryInstructions] = useState(
    initialAddress?.deliveryInstructions || ''
  );
  const [isDefault, setIsDefault] = useState(initialAddress?.isDefault ?? false);
  const [fieldErrors, setFieldErrors] = useState<AddressFieldErrors>({});

  function handleSave() {
    const payload: AddressFormInput = {
      label: label.trim() || 'Home',
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      line1: line1.trim(),
      line2: line2.trim() || undefined,
      city: city.trim(),
      state: state.trim(),
      postalCode: postalCode.trim(),
      country: initialAddress?.country || 'India',
      deliveryInstructions: deliveryInstructions.trim() || undefined,
      isDefault,
    };

    const errors = validateAddressForm(payload);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    void onSubmit(payload);
  }

  return (
    <BottomSheetModal
      visible={visible}
      title={initialAddress ? 'Edit Address' : 'Add Delivery Address'}
      onClose={onClose}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.form}>
        <View style={styles.labelRow}>
          {LABEL_OPTIONS.map((opt) => (
            <FilterChip
              key={opt}
              label={opt}
              selected={label === opt}
              onPress={() => setLabel(opt)}
            />
          ))}
        </View>

        <Input
          label="Full Name"
          value={recipientName}
          onChangeText={setRecipientName}
          placeholder="Aarav Sharma"
          error={fieldErrors.recipientName}
        />
        <Input
          label="Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder="+91 9876543210"
          error={fieldErrors.phone}
        />
        <Input
          label="House / Building / Flat"
          value={line1}
          onChangeText={setLine1}
          placeholder="Flat 402, Sunshine Residency"
          error={fieldErrors.line1}
        />
        <Input
          label="Street / Area / Landmark (Optional)"
          value={line2}
          onChangeText={setLine2}
          placeholder="MG Road, Near Central Park"
        />

        <View style={styles.row}>
          <Input
            label="City"
            value={city}
            onChangeText={setCity}
            placeholder="Mumbai"
            error={fieldErrors.city}
            containerStyle={styles.flexField}
          />
          <Input
            label="State"
            value={state}
            onChangeText={setState}
            placeholder="Maharashtra"
            error={fieldErrors.state}
            containerStyle={styles.flexField}
          />
        </View>

        <Input
          label="Postal Code"
          value={postalCode}
          onChangeText={setPostalCode}
          keyboardType="number-pad"
          placeholder="400001"
          error={fieldErrors.postalCode}
        />
        <Input
          label="Delivery Instructions (Optional)"
          value={deliveryInstructions}
          onChangeText={setDeliveryInstructions}
          placeholder="Ring doorbell, leave with security"
        />

        <View style={styles.switchRow}>
          <Text style={[Typography.bodyMedium, { color: colors.text }]}>
            Set as default address
          </Text>
          <Switch
            value={isDefault}
            onValueChange={setIsDefault}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>

        {serverError ? (
          <Text style={[Typography.caption, { color: colors.error }]}>{serverError}</Text>
        ) : null}

        <Button
          label={initialAddress ? 'Save Changes' : 'Save Address'}
          loading={submitting}
          fullWidth
          onPress={handleSave}
        />
      </ScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  labelRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  flexField: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.xs,
  },
});
