import { SymbolView } from 'expo-symbols';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { Badge } from '@/components/ui';
import { IconSizes, ImageSizes, Radii, Shadows, Spacing, Typography, useAppTheme } from '@/theme';
import { formatPaiseToInr } from '@/utils/formatCurrency';
import type { Product } from '../types';
import { resolveMobileImageUrl } from '../utils';
import { ProductImage } from './ProductImage';

export interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
  onQuickAdd?: (product: Product) => void;
  adding?: boolean;
  style?: StyleProp<ViewStyle>;
}

export const ProductCard = React.memo(function ProductCard({
  product,
  onPress,
  onQuickAdd,
  adding = false,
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
          opacity: pressed ? 0.92 : 1,
        },
        style,
      ]}>
      <ProductImage uri={imageUri} aspectRatio={ImageSizes.cardAspectRatio} borderRadius={Radii.md} />

      <View style={styles.body}>
        <View style={styles.metaBlock}>
          <View style={styles.topRow}>
            <Text style={[Typography.label, { color: colors.primary }]}>
              {product.category === 'cake' ? 'CAKE' : 'COOKIE'}
            </Text>
            <Badge
              label={inStock ? 'In Stock' : 'Sold Out'}
              tone={inStock ? 'success' : 'error'}
              size="sm"
            />
          </View>

          <Text
            style={[Typography.bodyMedium, styles.title, { color: colors.text }]}
            numberOfLines={2}>
            {product.name}
          </Text>
        </View>

        <View style={styles.footerRow}>
          <Text style={[Typography.h3, { color: colors.text }]}>
            {formatPaiseToInr(product.priceInPaise)}
          </Text>

          {onQuickAdd ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add ${product.name} to cart`}
              disabled={!inStock || adding}
              hitSlop={6}
              onPress={(e) => {
                e.stopPropagation();
                onQuickAdd(product);
              }}
              style={({ pressed }) => [
                styles.addBtn,
                {
                  backgroundColor: !inStock
                    ? colors.surfaceMuted
                    : pressed
                      ? colors.primaryPressed
                      : colors.primary,
                  opacity: !inStock ? 0.55 : 1,
                },
              ]}>
              {adding ? (
                <ActivityIndicator size="small" color={colors.primaryText} />
              ) : (
                <SymbolView
                  name={{ ios: 'plus', android: 'add', web: 'add' }}
                  tintColor={inStock ? colors.primaryText : colors.textMuted}
                  size={IconSizes.sm}
                />
              )}
            </Pressable>
          ) : null}
        </View>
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
    flex: 1,
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  metaBlock: {
    gap: Spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  title: {
    minHeight: 44,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  addBtn: {
    width: 34,
    height: 34,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
