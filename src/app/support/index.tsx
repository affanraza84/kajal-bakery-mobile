import { useUser } from '@clerk/expo';
import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card, Input } from '@/components/ui';
import { useCustomerProfileQuery } from '@/features/profile';
import { submitContactInquiry } from '@/features/support/api';
import { Spacing, Typography, useAppTheme } from '@/theme';

export default function SupportScreen() {
  const { colors } = useAppTheme();
  const { user } = useUser();
  const profileQuery = useCustomerProfileQuery();

  const [name, setName] = useState(profileQuery.data?.name || user?.fullName || '');
  const [email, setEmail] = useState(
    profileQuery.data?.email || user?.primaryEmailAddress?.emailAddress || ''
  );
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [sentSuccess, setSentSuccess] = useState(false);

  const contactMutation = useMutation({
    mutationFn: submitContactInquiry,
  });

  async function handleSend() {
    setFormError(null);
    setSentSuccess(false);

    if (!name.trim() || !email.trim() || !message.trim()) {
      setFormError('Name, email, and message are required.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }

    try {
      await contactMutation.mutateAsync({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim() || 'Mobile App Support',
        message: message.trim(),
      });
      setSentSuccess(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to send message. Please try again.'
      );
    }
  }

  return (
    <ScreenContainer scroll edges={['bottom']}>
      <View style={styles.header}>
        <Text style={[Typography.h1, { color: colors.text }]}>Contact &amp; Support</Text>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          Questions about an order, delivery, or cancellation? Send a message to the Kajal
          Bakery team.
        </Text>
      </View>

      <Card variant="elevated" style={styles.card}>
        <Input
          label="Your Name"
          value={name}
          onChangeText={setName}
          placeholder="Aarav Sharma"
        />
        <Input
          label="Email Address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="you@example.com"
        />
        <Input
          label="Subject (Optional)"
          value={subject}
          onChangeText={setSubject}
          placeholder="Order inquiry / Cancellation request"
        />
        <Input
          label="Message"
          value={message}
          onChangeText={setMessage}
          multiline
          numberOfLines={4}
          placeholder="Tell us how we can help..."
        />

        {formError ? (
          <Text style={[Typography.caption, { color: colors.error }]}>{formError}</Text>
        ) : null}

        {sentSuccess ? (
          <Text style={[Typography.caption, { color: colors.success }]}>
            Message sent! Our team will get back to you shortly.
          </Text>
        ) : null}

        <Button
          label="Send Message"
          loading={contactMutation.isPending}
          fullWidth
          onPress={handleSend}
        />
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
