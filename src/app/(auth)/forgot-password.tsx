import { useSignIn } from '@clerk/expo';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, Input } from '@/components/ui';
import { formatClerkError } from '@/features/auth/clerkError';
import { Spacing, Typography, useAppTheme } from '@/theme';

type RecoveryStep = 'request_email' | 'verify_code' | 'new_password';

export default function ForgotPasswordScreen() {
  const { colors } = useAppTheme();
  const { signIn, fetchStatus } = useSignIn();

  const [step, setStep] = useState<RecoveryStep>('request_email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isBusy = fetchStatus === 'fetching';

  async function handleSendResetCode() {
    setErrorMessage(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage('Please enter your account email address.');
      return;
    }

    const createResult = await signIn.create({ identifier: trimmedEmail });
    if (createResult.error) {
      setErrorMessage(formatClerkError(createResult.error));
      return;
    }

    const sendResult = await signIn.resetPasswordEmailCode.sendCode();
    if (sendResult.error) {
      setErrorMessage(formatClerkError(sendResult.error));
      return;
    }

    setStep('verify_code');
  }

  async function handleVerifyCode() {
    setErrorMessage(null);
    const trimmedCode = code.trim();
    if (!trimmedCode) {
      setErrorMessage('Please enter the reset code sent to your email.');
      return;
    }

    const verifyResult = await signIn.resetPasswordEmailCode.verifyCode({
      code: trimmedCode,
    });

    if (verifyResult.error) {
      setErrorMessage(formatClerkError(verifyResult.error, 'Invalid reset code.'));
      return;
    }

    setStep('new_password');
  }

  async function handleSubmitPassword() {
    setErrorMessage(null);
    if (newPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters.');
      return;
    }

    const submitResult = await signIn.resetPasswordEmailCode.submitPassword({
      password: newPassword,
    });

    if (submitResult.error) {
      setErrorMessage(formatClerkError(submitResult.error));
      return;
    }

    if (signIn.status === 'complete') {
      const finalizeResult = await signIn.finalize();
      if (finalizeResult.error) {
        setErrorMessage(formatClerkError(finalizeResult.error));
        return;
      }
      router.replace('/(tabs)');
    }
  }

  return (
    <ScreenContainer scroll keyboardAvoiding edges={['bottom']}>
      <View style={styles.header}>
        <Text style={[Typography.h1, { color: colors.text }]}>Reset Password</Text>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          {step === 'request_email'
            ? 'Enter your email address to receive a password reset code.'
            : step === 'verify_code'
              ? `Enter the verification code sent to ${email.trim()}.`
              : 'Choose a new password for your Kajal Bakery account.'}
        </Text>
      </View>

      <Card variant="elevated" style={styles.card}>
        {step === 'request_email' ? (
          <>
            <Input
              label="Email Address"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder="you@example.com"
            />
            {errorMessage ? (
              <Text style={[Typography.caption, { color: colors.error }]}>{errorMessage}</Text>
            ) : null}
            <Button
              label="Send Reset Code"
              loading={isBusy}
              fullWidth
              onPress={handleSendResetCode}
            />
          </>
        ) : step === 'verify_code' ? (
          <>
            <Input
              label="Reset Code"
              value={code}
              onChangeText={setCode}
              keyboardType="number-pad"
              placeholder="6-digit code"
            />
            {errorMessage ? (
              <Text style={[Typography.caption, { color: colors.error }]}>{errorMessage}</Text>
            ) : null}
            <Button
              label="Verify Code"
              loading={isBusy}
              fullWidth
              onPress={handleVerifyCode}
            />
          </>
        ) : (
          <>
            <Input
              label="New Password"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              autoComplete="new-password"
              placeholder="At least 8 characters"
            />
            {errorMessage ? (
              <Text style={[Typography.caption, { color: colors.error }]}>{errorMessage}</Text>
            ) : null}
            <Button
              label="Update Password & Sign In"
              loading={isBusy}
              fullWidth
              onPress={handleSubmitPassword}
            />
          </>
        )}
      </Card>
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
});
