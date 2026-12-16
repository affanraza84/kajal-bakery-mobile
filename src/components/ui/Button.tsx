import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { ButtonDimensions, Radii, Spacing, Typography, useAppTheme } from '@/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  style,
  ...rest
}: ButtonProps) {
  const { colors } = useAppTheme();
  const isDisabled = disabled || loading;

  const containerColors: Record<
    ButtonVariant,
    { bg: string; pressedBg: string; border: string; text: string }
  > = {
    primary: {
      bg: colors.primary,
      pressedBg: colors.primaryPressed,
      border: colors.primary,
      text: colors.primaryText,
    },
    secondary: {
      bg: colors.accentSoft,
      pressedBg: colors.surfaceMuted,
      border: colors.accentSoft,
      text: colors.text,
    },
    outline: {
      bg: 'transparent',
      pressedBg: colors.surfaceMuted,
      border: colors.border,
      text: colors.text,
    },
    ghost: {
      bg: 'transparent',
      pressedBg: colors.surfaceMuted,
      border: 'transparent',
      text: colors.primary,
    },
    danger: {
      bg: colors.error,
      pressedBg: colors.error,
      border: colors.error,
      text: '#FFFFFF',
    },
  };

  const palette = containerColors[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        ButtonDimensions[size],
        fullWidth && styles.fullWidth,
        {
          backgroundColor: pressed && !isDisabled ? palette.pressedBg : palette.bg,
          borderColor: palette.border,
          opacity: isDisabled ? 0.55 : 1,
        },
        style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator size="small" color={palette.text} />
      ) : (
        <>
          {leftIcon}
          <Text
            numberOfLines={1}
            style={[
              size === 'sm' ? Typography.caption : Typography.bodyMedium,
              styles.label,
              { color: palette.text },
            ]}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function PrimaryButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="primary" {...props} />;
}

export function SecondaryButton(props: Omit<ButtonProps, 'variant'>) {
  return <Button variant="secondary" {...props} />;
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontWeight: '600',
    includeFontPadding: false,
  },
});
