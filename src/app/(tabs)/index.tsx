import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Button, Card } from '@/components/ui';
import { env } from '@/config/env';
import { useAuthStore } from '@/stores/authStore';
import { Spacing, Typography, useAppTheme } from '@/theme';

export default function HomeScreen() {
  const { colors } = useAppTheme();
  const authStatus = useAuthStore((s) => s.status);

  return (
    <ScreenContainer scroll>
      <View style={styles.hero}>
        <Text style={[Typography.label, { color: colors.primary }]}>
          ARTISAN CAKES &amp; COOKIES
        </Text>
        <Text style={[Typography.display, { color: colors.text }]}>Kajal Bakery</Text>
        <Text style={[Typography.body, { color: colors.textSecondary }]}>
          Freshly baked goods crafted daily and delivered to your door.
        </Text>
      </View>

      <Card variant="elevated" style={styles.actionsCard}>
        <Text style={[Typography.h3, { color: colors.text }]}>Explore</Text>
        <View style={styles.buttonRow}>
          <Button
            label="Browse Products"
            style={styles.flexButton}
            onPress={() => router.push('/(tabs)/products')}
          />
          <Button
            label="Categories"
            variant="secondary"
            style={styles.flexButton}
            onPress={() => router.push('/(tabs)/categories')}
          />
        </View>
      </Card>

      <Card variant="outlined" style={styles.metaCard}>
        <Text style={[Typography.label, { color: colors.textMuted }]}>
          ENVIRONMENT CONFIGURATION
        </Text>
        <View style={styles.metaRow}>
          <Text style={[Typography.caption, { color: colors.textSecondary }]}>Environment</Text>
          <Text style={[Typography.mono, { color: colors.text }]}>{env.appEnv}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={[Typography.caption, { color: colors.textSecondary }]}>API Base URL</Text>
          <Text style={[Typography.mono, { color: colors.text }]} numberOfLines={1}>
            {env.apiBaseUrl}
          </Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={[Typography.caption, { color: colors.textSecondary }]}>Auth State</Text>
          <Text style={[Typography.mono, { color: colors.text }]}>{authStatus}</Text>
        </View>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: Spacing.xs,
    paddingTop: Spacing.sm,
  },
  actionsCard: {
    gap: Spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  flexButton: {
    flex: 1,
  },
  metaCard: {
    gap: Spacing.sm,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.md,
  },
});
