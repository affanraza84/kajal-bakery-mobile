import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import React, { useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radii, Typography, useAppTheme } from '@/theme';

export interface ProductImageProps {
  uri: string | null;
  aspectRatio?: number;
  style?: StyleProp<ViewStyle>;
  borderRadius?: number;
}

export const ProductImage = React.memo(function ProductImage({
  uri,
  aspectRatio = 1,
  style,
  borderRadius = Radii.md,
}: ProductImageProps) {
  const { colors } = useAppTheme();
  const [hasError, setHasError] = useState(false);

  const showFallback = !uri || hasError;

  return (
    <View
      style={[
        styles.container,
        {
          aspectRatio,
          borderRadius,
          backgroundColor: colors.surfaceMuted,
        },
        style,
      ]}>
      {showFallback ? (
        <View style={styles.fallback}>
          <SymbolView
            name={{ ios: 'birthday.cake', android: 'cake', web: 'cake' }}
            tintColor={colors.textMuted}
            size={28}
          />
          <Text style={[Typography.caption, { color: colors.textMuted }]}>
            No image
          </Text>
        </View>
      ) : (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={200}
          onError={() => setHasError(true)}
        />
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
    overflow: 'hidden',
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
});
