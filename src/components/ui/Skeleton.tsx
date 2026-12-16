import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native';

import { Layout, Radii, Spacing, useAppTheme } from '@/theme';

export interface SkeletonBoxProps {
  width?: DimensionValue;
  height?: DimensionValue;
  aspectRatio?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export function SkeletonBox({
  width = '100%',
  height,
  aspectRatio,
  borderRadius = Radii.sm,
  style,
}: SkeletonBoxProps) {
  const { colors } = useAppTheme();
  const [pulse] = useState(() => new Animated.Value(0.45));

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          aspectRatio,
          borderRadius,
          backgroundColor: colors.surfaceMuted,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

export function ProductCardSkeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        style,
      ]}>
      <SkeletonBox aspectRatio={1} borderRadius={Radii.md} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <SkeletonBox width={46} height={12} />
          <SkeletonBox width={58} height={16} borderRadius={Radii.full} />
        </View>
        <SkeletonBox width="90%" height={16} />
        <SkeletonBox width="60%" height={16} />
        <SkeletonBox width={68} height={18} style={styles.priceGap} />
      </View>
    </View>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  const pairs = Math.ceil(count / 2);

  return (
    <View style={styles.grid}>
      {Array.from({ length: pairs }).map((_, rowIdx) => (
        <View key={rowIdx} style={styles.gridRow}>
          <ProductCardSkeleton style={styles.gridCard} />
          <ProductCardSkeleton style={styles.gridCard} />
        </View>
      ))}
    </View>
  );
}

export function ProductRowSkeleton({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.horizontalRow}>
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} style={styles.horizontalCard} />
      ))}
    </View>
  );
}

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
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceGap: {
    marginTop: 4,
  },
  grid: {
    gap: Spacing.md,
    paddingBottom: Layout.listBottomPadding,
  },
  gridRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  gridCard: {
    flex: 1,
  },
  horizontalRow: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  horizontalCard: {
    width: 172,
  },
});
