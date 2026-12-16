import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { InputDimensions, Radii, Spacing, Typography, useAppTheme } from '@/theme';

export interface InputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function Input({
  label,
  helperText,
  error,
  leftIcon,
  rightIcon,
  containerStyle,
  style,
  onFocus,
  onBlur,
  ...rest
}: InputProps) {
  const { colors } = useAppTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : focused
      ? colors.primary
      : colors.border;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <Text style={[Typography.label, styles.label, { color: colors.textSecondary }]}>
          {label}
        </Text>
      ) : null}

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.surface,
            borderColor,
          },
          rest.multiline && styles.multilineContainer,
        ]}>
        {leftIcon ? <View style={styles.iconSlot}>{leftIcon}</View> : null}

        <TextInput
          placeholderTextColor={colors.textMuted}
          style={[
            styles.input,
            Typography.body,
            { color: colors.text },
            rest.multiline && styles.multilineInput,
            style,
          ]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />

        {rightIcon ? <View style={styles.iconSlot}>{rightIcon}</View> : null}
      </View>

      {error ? (
        <Text style={[Typography.caption, { color: colors.error }]}>{error}</Text>
      ) : helperText ? (
        <Text style={[Typography.caption, { color: colors.textMuted }]}>{helperText}</Text>
      ) : null}
    </View>
  );
}

export const AppInput = Input;
export type AppInputProps = InputProps;

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  label: {
    marginBottom: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: InputDimensions.paddingHorizontal,
    minHeight: InputDimensions.minHeight,
    gap: Spacing.sm,
  },
  multilineContainer: {
    alignItems: 'flex-start',
    paddingVertical: InputDimensions.paddingVertical,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    paddingVertical: InputDimensions.paddingVertical,
    minHeight: InputDimensions.minHeight - 2,
  },
  multilineInput: {
    paddingVertical: 0,
    textAlignVertical: 'top',
  },
});
