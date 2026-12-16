import { useAuth, useUser } from '@clerk/expo';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, ErrorState, Input, LoadingState } from '@/components/ui';
import {
  useCustomerProfileQuery,
  useUpdateProfileMutation,
} from '@/features/profile';
import { FilterChip } from '@/features/products/components';
import { queryClient } from '@/services/api';
import {
  registerForPushNotificationsAsync,
  syncPushTokenToBackend,
} from '@/services/notifications';
import { useAuthStore } from '@/stores/authStore';
import { usePreferencesStore, type ThemePreference } from '@/stores/preferencesStore';
import { Spacing, Typography, useAppTheme } from '@/theme';

const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export default function ProfileScreen() {
  const { colors } = useAppTheme();
  const status = useAuthStore((s) => s.status);
  const { signOut } = useAuth();
  const { user, isLoaded } = useUser();

  const profileQuery = useCustomerProfileQuery();
  const updateProfileMutation = useUpdateProfileMutation();

  const themePreference = usePreferencesStore((s) => s.themePreference);
  const setThemePreference = usePreferencesStore((s) => s.setThemePreference);

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [notifStatus, setNotifStatus] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  function startEditing() {
    setNameInput(profileQuery.data?.name || user?.fullName || '');
    setEmailInput(
      profileQuery.data?.email || user?.primaryEmailAddress?.emailAddress || ''
    );
    setPhoneInput(profileQuery.data?.phone || '');
    setProfileMessage(null);
    setEditing(true);
  }

  async function handleSaveProfile() {
    setProfileMessage(null);
    try {
      await updateProfileMutation.mutateAsync({
        name: nameInput.trim() || undefined,
        email: emailInput.trim() || undefined,
        phone: phoneInput.trim() || undefined,
      });
      setEditing(false);
      setProfileMessage('Profile updated.');
    } catch (err) {
      setProfileMessage(
        err instanceof Error ? err.message : 'Failed to update profile.'
      );
    }
  }

  async function handleEnableNotifications() {
    setNotifStatus(null);
    const token = await registerForPushNotificationsAsync();
    if (token) {
      try {
        await syncPushTokenToBackend(token);
        setNotifStatus('Push notifications enabled and synced.');
      } catch {
        setNotifStatus('Notifications enabled locally.');
      }
    } else {
      setNotifStatus(
        'Local order notifications ready. Remote push requires a physical device with an EAS project ID.'
      );
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
      queryClient.clear();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <ScreenContainer scroll>
      <Text style={[Typography.h1, { color: colors.text }]}>Profile</Text>

      {status === 'loading' || (status === 'authenticated' && !isLoaded) ? (
        <LoadingState message="Restoring session..." />
      ) : status !== 'authenticated' ? (
        <View style={styles.sectionList}>
          <AuthGuardNotice
            title="Sign in to manage profile"
            description="Manage your saved delivery addresses, custom cake requests, and contact details once signed in."
          />

          <Card variant="outlined" style={styles.card}>
            <Text style={[Typography.label, { color: colors.textMuted }]}>
              APPEARANCE
            </Text>
            <View style={styles.chipRow}>
              {THEME_OPTIONS.map((opt) => (
                <FilterChip
                  key={opt.value}
                  label={opt.label}
                  selected={themePreference === opt.value}
                  onPress={() => setThemePreference(opt.value)}
                />
              ))}
            </View>
          </Card>

          <Button
            label="Contact & Support"
            variant="outline"
            fullWidth
            onPress={() => router.push('/support')}
          />
        </View>
      ) : profileQuery.isLoading ? (
        <LoadingState message="Loading customer profile..." />
      ) : profileQuery.isError ? (
        <ErrorState
          title="Could not load profile"
          message={profileQuery.error.message}
          onRetry={() => profileQuery.refetch()}
        />
      ) : (
        <View style={styles.sectionList}>
          {/* Customer Details */}
          <Card variant="elevated" style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={[Typography.label, { color: colors.textMuted }]}>
                CUSTOMER DETAILS
              </Text>
              {!editing ? (
                <Button label="Edit" variant="ghost" size="sm" onPress={startEditing} />
              ) : null}
            </View>

            {editing ? (
              <View style={styles.form}>
                <Input
                  label="Full Name"
                  value={nameInput}
                  onChangeText={setNameInput}
                  placeholder="Your name"
                />
                <Input
                  label="Contact Email"
                  value={emailInput}
                  onChangeText={setEmailInput}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="you@example.com"
                />
                <Input
                  label="Phone Number"
                  value={phoneInput}
                  onChangeText={setPhoneInput}
                  keyboardType="phone-pad"
                  placeholder="+91 9876543210"
                />
                <View style={styles.editActions}>
                  <Button
                    label="Cancel"
                    variant="outline"
                    size="sm"
                    style={styles.flexBtn}
                    onPress={() => setEditing(false)}
                  />
                  <Button
                    label="Save"
                    size="sm"
                    loading={updateProfileMutation.isPending}
                    style={styles.flexBtn}
                    onPress={handleSaveProfile}
                  />
                </View>
              </View>
            ) : (
              <>
                <View style={styles.row}>
                  <Text style={[Typography.caption, { color: colors.textMuted }]}>Name</Text>
                  <Text style={[Typography.bodyMedium, { color: colors.text }]}>
                    {profileQuery.data?.name || user?.fullName || 'Not set'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={[Typography.caption, { color: colors.textMuted }]}>Email</Text>
                  <Text style={[Typography.body, { color: colors.textSecondary }]}>
                    {profileQuery.data?.email ||
                      user?.primaryEmailAddress?.emailAddress ||
                      '—'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={[Typography.caption, { color: colors.textMuted }]}>Phone</Text>
                  <Text style={[Typography.body, { color: colors.textSecondary }]}>
                    {profileQuery.data?.phone || 'Not set'}
                  </Text>
                </View>
              </>
            )}

            {profileMessage ? (
              <Text
                style={[
                  Typography.caption,
                  {
                    color: updateProfileMutation.isError
                      ? colors.error
                      : colors.success,
                  },
                ]}>
                {profileMessage}
              </Text>
            ) : null}
          </Card>

          {/* Preferences */}
          <Card variant="outlined" style={styles.card}>
            <Text style={[Typography.label, { color: colors.textMuted }]}>
              PREFERENCES &amp; NOTIFICATIONS
            </Text>
            <View style={styles.chipRow}>
              {THEME_OPTIONS.map((opt) => (
                <FilterChip
                  key={opt.value}
                  label={opt.label}
                  selected={themePreference === opt.value}
                  onPress={() => setThemePreference(opt.value)}
                />
              ))}
            </View>
            <Button
              label="Enable Order Notifications"
              variant="secondary"
              size="sm"
              onPress={handleEnableNotifications}
            />
            {notifStatus ? (
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                {notifStatus}
              </Text>
            ) : null}
          </Card>

          {/* Account Actions */}
          <Card variant="outlined" style={styles.card}>
            <Button
              label="Manage Delivery Addresses"
              variant="secondary"
              fullWidth
              onPress={() => router.push('/profile/addresses')}
            />
            <Button
              label="Custom Cake Orders"
              variant="outline"
              fullWidth
              onPress={() => router.push('/custom-orders')}
            />
            <Button
              label="Contact & Support"
              variant="outline"
              fullWidth
              onPress={() => router.push('/support')}
            />
          </Card>

          <Button
            label="Sign Out"
            variant="danger"
            loading={signingOut}
            fullWidth
            onPress={handleSignOut}
          />
        </View>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionList: {
    gap: Spacing.md,
  },
  card: {
    gap: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  row: {
    gap: 2,
  },
  form: {
    gap: Spacing.sm,
  },
  editActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingTop: Spacing.xs,
  },
  flexBtn: {
    flex: 1,
  },
  chipRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
});
