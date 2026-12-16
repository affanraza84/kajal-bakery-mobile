import { useUser } from '@clerk/expo';
import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { AppHeader, Card, Input, PrimaryButton } from '@/components/ui';
import { useCustomerProfileQuery } from '@/features/profile';
import { submitContactInquiry } from '@/features/support/api';
import { toast } from '@/stores/uiStore';
import { Spacing, Typography, useAppTheme } from '@/theme';
import { getFeedbackErrorMessage } from '@/utils/feedbackError';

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
    if (contactMutation.isPending) return;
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
      toast.success('Message sent! Our team will get back to you shortly.');
    } catch (err) {
      const msg = getFeedbackErrorMessage(err, 'Unable to send message. Please try again.');
      setFormError(msg);
      toast.error(msg);
    }
  }

  return (
    <ScreenContainer scroll keyboardAvoiding edges={['bottom']}>
      <AppHeader
        title="Contact & Support"
        subtitle="Questions about an order, delivery, or cancellation? Send a message to the Kajal Bakery team."
      />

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

        <PrimaryButton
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
  card: {
    gap: Spacing.md,
  },
});
