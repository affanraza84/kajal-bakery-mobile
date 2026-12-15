import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { Radii, Shadows, Spacing, Typography, useAppTheme } from '@/theme';
import { formatPaiseToInr } from '@/utils/formatCurrency';
import type { Product } from '../types';
import { resolveMobileImageUrl } from '../utils';
import { ProductImage } from './ProductImage';

export interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
  style?: StyleProp<ViewStyle>;
}

export const ProductCard = React.memo(function ProductCard({
  product,
  onPress,
  style,
}: ProductCardProps) {
  const { colors } = useAppTheme();
  const imageUri = resolveMobileImageUrl(product.images[0], product.imagePaths[0]);
  const inStock = product.isAvailable && product.stock > 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={product.name}
      onPress={() => onPress(product)}
      style={({ pressed }) => [
        styles.card,
        Shadows.sm,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: pressed ? 0.88 : 1,
        },
        style,
      ]}>
      <ProductImage uri={imageUri} aspectRatio={1} borderRadius={Radii.md} />

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={[Typography.label, { color: colors.primary }]}>
            {product.category === 'cake' ? 'CAKE' : 'COOKIE'}
          </Text>
          <View
            style={[
              styles.badge,
              {
                backgroundColor: inStock ? colors.successSoft : colors.errorSoft,
              },
            ]}>
            <Text
              style={[
                Typography.label,
                { color: inStock ? colors.success : colors.error, fontSize: 10 },
              ]}>
              {inStock ? 'Available' : 'Sold Out'}
            </Text>
          </View>
        </View>

        <Text
          style={[Typography.bodyMedium, styles.title, { color: colors.text }]}
          numberOfLines={2}>
          {product.name}
        </Text>

        <Text style={[Typography.h3, { color: colors.text }]}>
          {formatPaiseToInr(product.priceInPaise)}
        </Text>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.sm,
    gap: Spacing.sm,
  },
  body: {
    gap: Spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radii.full,
  },
  title: {
    minHeight: 44,
  },
});
