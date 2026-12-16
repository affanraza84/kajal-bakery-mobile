import { useSignIn } from '@clerk/expo';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, Input } from '@/components/ui';
import { formatClerkError } from '@/features/auth/clerkError';
import { Spacing, Typography, useAppTheme } from '@/theme';

export default function SignInScreen() {
  const { colors } = useAppTheme();
  const { signIn, fetchStatus } = useSignIn();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [needsSecondFactor, setNeedsSecondFactor] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isBusy = fetchStatus === 'fetching';

  async function handleSignIn() {
    setErrorMessage(null);
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    const { error } = await signIn.password({
      emailAddress: trimmedEmail,
      password,
    });

    if (error) {
      setErrorMessage(formatClerkError(error, 'Invalid email or password.'));
      return;
    }

    if (signIn.status === 'complete') {
      const finalizeResult = await signIn.finalize();
      if (finalizeResult.error) {
        setErrorMessage(formatClerkError(finalizeResult.error));
        return;
      }
      router.replace('/(tabs)');
      return;
    }

    if (
      signIn.status === 'needs_second_factor' ||
      signIn.status === 'needs_client_trust'
    ) {
      const sendResult = await signIn.mfa.sendEmailCode();
      if (sendResult.error) {
        setErrorMessage(formatClerkError(sendResult.error));
        return;
      }
      setNeedsSecondFactor(true);
      return;
    }

    setErrorMessage('Additional verification is required to complete sign-in.');
  }

  async function handleVerifySecondFactor() {
    setErrorMessage(null);
    const code = verificationCode.trim();
    if (!code) {
      setErrorMessage('Please enter the verification code sent to your email.');
      return;
    }

    const verifyResult = await signIn.mfa.verifyEmailCode({ code });
    if (verifyResult.error) {
      setErrorMessage(formatClerkError(verifyResult.error, 'Invalid verification code.'));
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
        <Text style={[Typography.h1, { color: colors.text }]}>Welcome back</Text>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          Sign in to your Kajal Bakery account.
        </Text>
      </View>

      <Card variant="elevated" style={styles.card}>
        {!needsSecondFactor ? (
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
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              placeholder="Enter your password"
            />
            {errorMessage ? (
              <Text style={[Typography.caption, { color: colors.error }]}>{errorMessage}</Text>
            ) : null}
            <Button
              label="Sign In"
              loading={isBusy}
              fullWidth
              onPress={handleSignIn}
            />
            <Button
              label="Forgot Password?"
              variant="ghost"
              size="sm"
              onPress={() => router.push('/(auth)/forgot-password')}
            />
          </>
        ) : (
          <>
            <Text style={[Typography.body, { color: colors.textSecondary }]}>
              Enter the verification code sent to {email.trim()}.
            </Text>
            <Input
              label="Verification Code"
              value={verificationCode}
              onChangeText={setVerificationCode}
              keyboardType="number-pad"
              placeholder="6-digit code"
            />
            {errorMessage ? (
              <Text style={[Typography.caption, { color: colors.error }]}>{errorMessage}</Text>
            ) : null}
            <Button
              label="Verify & Sign In"
              loading={isBusy}
              fullWidth
              onPress={handleVerifySecondFactor}
            />
            <Button
              label="Start Over"
              variant="ghost"
              size="sm"
              onPress={() => {
                setNeedsSecondFactor(false);
                setVerificationCode('');
                setErrorMessage(null);
              }}
            />
          </>
        )}
      </Card>

      <View style={styles.footer}>
        <Button
          label="New to Kajal Bakery? Create Account"
          variant="outline"
          fullWidth
          onPress={() => router.replace('/(auth)/sign-up')}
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
  footer: {
    paddingTop: Spacing.sm,
  },
});
