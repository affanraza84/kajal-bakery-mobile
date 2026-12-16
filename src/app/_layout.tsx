import { ClerkProvider } from '@clerk/expo';
import { tokenCache } from '@clerk/expo/token-cache';
import { QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ErrorState, ToastViewport } from '@/components/ui';
import { env } from '@/config/env';
import { queryClient } from '@/services/api';
import { ClerkSessionSync } from '@/services/auth/ClerkSessionSync';
import { useAppTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { colors, isDark } = useAppTheme();

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      primary: colors.primary,
    },
  };

  if (env.configError || !env.clerkPublishableKey) {
    return (
      <ThemeProvider value={navigationTheme}>
        <ErrorState
          title="Configuration Required"
          message={
            env.configError ||
            'EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is not configured for this environment.'
          }
        />
      </ThemeProvider>
    );
  }

  return (
    <ClerkProvider publishableKey={env.clerkPublishableKey} tokenCache={tokenCache}>
      <QueryClientProvider client={queryClient}>
        <ClerkSessionSync />
        <ThemeProvider value={navigationTheme}>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.surface },
              headerTintColor: colors.text,
              contentStyle: { backgroundColor: colors.background },
            }}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="(auth)"
              options={{ headerShown: false, presentation: 'modal' }}
            />
            <Stack.Screen name="products/[id]" options={{ title: 'Product Details' }} />
            <Stack.Screen name="checkout/index" options={{ title: 'Checkout' }} />
            <Stack.Screen name="orders/[id]" options={{ title: 'Order Details' }} />
            <Stack.Screen name="profile/addresses" options={{ title: 'Delivery Addresses' }} />
            <Stack.Screen name="custom-orders/index" options={{ title: 'Custom Cake Orders' }} />
            <Stack.Screen name="support/index" options={{ title: 'Contact & Support' }} />
          </Stack>
          <ToastViewport />
        </ThemeProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}
