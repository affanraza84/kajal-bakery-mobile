import { SymbolView, type SFSymbol } from 'expo-symbols';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useUiStore, type ToastItem, type ToastType } from '@/stores/uiStore';
import { IconSizes, Layout, Radii, Shadows, Spacing, Typography, useAppTheme } from '@/theme';

const ICON_MAP: Record<ToastType, { ios: SFSymbol; android: string }> = {
  success: { ios: 'checkmark.circle.fill', android: 'check_circle' },
  error: { ios: 'xmark.circle.fill', android: 'error' },
  warning: { ios: 'exclamationmark.triangle.fill', android: 'warning' },
  info: { ios: 'info.circle.fill', android: 'info' },
};

function ToastRow({ item }: { item: ToastItem }) {
  const { colors } = useAppTheme();
  const dismissToast = useUiStore((s) => s.dismissToast);
  const [opacity] = useState(() => new Animated.Value(0));
  const [translateY] = useState(() => new Animated.Value(-14));
  const dismissedRef = useRef(false);

  const handleDismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: -10,
        duration: 180,
        useNativeDriver: true,
      }),
    ]).start(() => {
      dismissToast(item.id);
    });
  }, [dismissToast, item.id, opacity, translateY]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        damping: 18,
        stiffness: 220,
      }),
    ]).start();

    const timer = setTimeout(handleDismiss, item.durationMs);
    return () => clearTimeout(timer);
  }, [handleDismiss, item.durationMs, opacity, translateY]);

  const toneStyle =
    item.type === 'success'
      ? { bg: colors.surface, border: colors.success, icon: colors.success }
      : item.type === 'error'
        ? { bg: colors.surface, border: colors.error, icon: colors.error }
        : item.type === 'warning'
          ? { bg: colors.surface, border: colors.warning, icon: colors.warning }
          : { bg: colors.surface, border: colors.primary, icon: colors.primary };

  const iconDef = ICON_MAP[item.type];

  return (
    <Animated.View
      style={[
        styles.toastWrap,
        {
          opacity,
          transform: [{ translateY }],
        },
      ]}>
      <Pressable
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        onPress={handleDismiss}
        style={[
          styles.toast,
          Shadows.md,
          {
            backgroundColor: toneStyle.bg,
            borderColor: toneStyle.border,
          },
        ]}>
        <View style={[styles.accentBar, { backgroundColor: toneStyle.border }]} />
        <SymbolView
          name={{
            ios: iconDef.ios,
            android: iconDef.android as never,
            web: iconDef.android as never,
          }}
          tintColor={toneStyle.icon}
          size={IconSizes.md}
        />
        <Text
          numberOfLines={3}
          style={[Typography.bodyMedium, styles.message, { color: colors.text }]}>
          {item.message}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

export function ToastViewport() {
  const insets = useSafeAreaInsets();
  const toasts = useUiStore((s) => s.toasts);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.viewport,
        {
          top: Math.max(insets.top, Spacing.sm) + Spacing.xs,
        },
      ]}>
      {toasts.map((item) => (
        <ToastRow key={item.id} item={item} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: {
    position: 'absolute',
    left: Layout.screenPadding,
    right: Layout.screenPadding,
    zIndex: 9999,
    gap: Spacing.xs,
  },
  toastWrap: {
    width: '100%',
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    borderWidth: 1,
    paddingVertical: Spacing.md,
    paddingRight: Spacing.md,
    paddingLeft: Spacing.sm,
    gap: Spacing.sm,
    overflow: 'hidden',
  },
  accentBar: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: Radii.full,
  },
  message: {
    flex: 1,
  },
});
