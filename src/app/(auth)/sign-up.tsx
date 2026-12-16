import { useSignUp } from '@clerk/expo';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, Input } from '@/components/ui';
import { formatClerkError } from '@/features/auth/clerkError';
import { Spacing, Typography, useAppTheme } from '@/theme';

export default function SignUpScreen() {
  const { colors } = useAppTheme();
  const { signUp, fetchStatus } = useSignUp();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [pendingVerification, setPendingVerification] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isBusy = fetchStatus === 'fetching';

  const supportsFirstName =
    signUp.requiredFields.includes('first_name') ||
    signUp.optionalFields.includes('first_name');
  const supportsLastName =
    signUp.requiredFields.includes('last_name') ||
    signUp.optionalFields.includes('last_name');

  async function handleSignUp() {
    setErrorMessage(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Email address and password are required.');
      return;
    }

    const { error } = await signUp.password({
      emailAddress: trimmedEmail,
      password,
      ...(supportsFirstName && firstName.trim() ? { firstName: firstName.trim() } : {}),
      ...(supportsLastName && lastName.trim() ? { lastName: lastName.trim() } : {}),
    });

    if (error) {
      setErrorMessage(formatClerkError(error, 'Could not create account.'));
      return;
    }

    if (signUp.status === 'complete') {
      const finalizeResult = await signUp.finalize();
      if (finalizeResult.error) {
        setErrorMessage(formatClerkError(finalizeResult.error));
        return;
      }
      router.replace('/(tabs)');
      return;
    }

    const sendResult = await signUp.verifications.sendEmailCode();
    if (sendResult.error) {
      setErrorMessage(formatClerkError(sendResult.error));
      return;
    }

    setPendingVerification(true);
  }

  async function handleVerifyEmail() {
    setErrorMessage(null);
    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setErrorMessage('Please enter the verification code from your email.');
      return;
    }

    const verifyResult = await signUp.verifications.verifyEmailCode({
      code: trimmedCode,
    });

    if (verifyResult.error) {
      setErrorMessage(formatClerkError(verifyResult.error, 'Invalid verification code.'));
      return;
    }

    if (signUp.status === 'complete') {
      const finalizeResult = await signUp.finalize();
      if (finalizeResult.error) {
        setErrorMessage(formatClerkError(finalizeResult.error));
        return;
      }
      router.replace('/(tabs)');
      return;
    }

    setErrorMessage('Verification incomplete. Please check your details and try again.');
  }

  async function handleResendCode() {
    setErrorMessage(null);
    const resendResult = await signUp.verifications.sendEmailCode();
    if (resendResult.error) {
      setErrorMessage(formatClerkError(resendResult.error));
    }
  }

  return (
    <ScreenContainer scroll keyboardAvoiding edges={['bottom']}>
      <View style={styles.header}>
        <Text style={[Typography.h1, { color: colors.text }]}>
          {pendingVerification ? 'Verify your email' : 'Create Account'}
        </Text>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          {pendingVerification
            ? `Enter the 6-digit code sent to ${email.trim()}.`
            : 'Join Kajal Bakery for faster checkout and order tracking.'}
        </Text>
      </View>

      <Card variant="elevated" style={styles.card}>
        {!pendingVerification ? (
          <>
            {(supportsFirstName || supportsLastName) ? (
              <View style={styles.nameRow}>
                {supportsFirstName ? (
                  <Input
                    label="First Name"
                    value={firstName}
                    onChangeText={setFirstName}
                    placeholder="Aarav"
                    containerStyle={styles.flexField}
                  />
                ) : null}
                {supportsLastName ? (
                  <Input
                    label="Last Name"
                    value={lastName}
                    onChangeText={setLastName}
                    placeholder="Sharma"
                    containerStyle={styles.flexField}
                  />
                ) : null}
              </View>
            ) : null}
            <Input
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="new-password"
              placeholder="At least 8 characters"
            />
            {errorMessage ? (
              <Text style={[Typography.caption, { color: colors.error }]}>{errorMessage}</Text>
            ) : null}
            <Button
              label="Create Account"
              loading={isBusy}
              fullWidth
              onPress={handleSignUp}
            />
          </>
        ) : (
          <>
            <Input
              label="Verification Code"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              placeholder="6-digit code"
            />
            {errorMessage ? (
              <Text style={[Typography.caption, { color: colors.error }]}>{errorMessage}</Text>
            ) : null}
            <Button
              label="Verify Email"
              loading={isBusy}
              fullWidth
              onPress={handleVerifyEmail}
            />
            <Button
              label="Resend Code"
              variant="ghost"
              size="sm"
              disabled={isBusy}
              onPress={handleResendCode}
            />
          </>
        )}
      </Card>

      <View style={styles.footer}>
        <Button
          label="Already have an account? Sign In"
          variant="outline"
          fullWidth
          onPress={() => router.replace('/(auth)/sign-in')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: Spacing.xs,
  },
  card: {
    gap: Spacing.md,
  },
  nameRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  flexField: {
    flex: 1,
  },
  footer: {
    paddingTop: Spacing.sm,
  },
});
