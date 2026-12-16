import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthGuardNotice } from '@/components/common/AuthGuardNotice';
import { ScreenContainer } from '@/components/layout/ScreenContainer';
import { Card, EmptyState, ErrorState, LoadingState } from '@/components/ui';
import { useInfiniteOrdersQuery } from '@/features/orders';
import {
  getOrderTone,
  getPaymentTone,
  OrderStatusBadge,
} from '@/features/orders/components/OrderStatusBadge';
import { useAuthStore } from '@/stores/authStore';
import { Spacing, Typography, useAppTheme } from '@/theme';
import { formatPaiseToInr } from '@/utils/formatCurrency';

export default function OrdersScreen() {
  const { colors } = useAppTheme();
  const status = useAuthStore((s) => s.status);
  const ordersQuery = useInfiniteOrdersQuery(15);

  const orders = useMemo(
    () => ordersQuery.data?.pages.flatMap((page) => page.orders) ?? [],
    [ordersQuery.data]
  );

  return (
    <ScreenContainer contentContainerStyle={styles.container}>
      <Text style={[Typography.h1, { color: colors.text }]}>Orders</Text>

      {status !== 'authenticated' ? (
        <AuthGuardNotice
          title="Sign in to track orders"
          description="View your past orders, payment status, and delivery updates after signing in."
        />
      ) : ordersQuery.isLoading ? (
        <LoadingState fullScreen message="Loading your orders..." />
      ) : ordersQuery.isError ? (
        <ErrorState
          title="Could not load orders"
          message={ordersQuery.error.message}
          onRetry={() => ordersQuery.refetch()}
        />
      ) : orders.length === 0 ? (
        <Card variant="outlined">
          <EmptyState
            title="No orders yet"
            description="Once you place an order, you can track its status here."
            actionLabel="Browse Products"
            onAction={() => router.push('/(tabs)/products')}
          />
        </Card>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={ordersQuery.isRefetching && !ordersQuery.isFetchingNextPage}
          onRefresh={() => {
            void ordersQuery.refetch();
          }}
          onEndReached={() => {
            if (ordersQuery.hasNextPage && !ordersQuery.isFetchingNextPage) {
              void ordersQuery.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => {
            const itemCount = item.items.reduce((sum, i) => sum + i.quantity, 0);
            const dateLabel = new Date(item.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <Pressable
                onPress={() =>
                  router.push({ pathname: '/orders/[id]', params: { id: item.id } })
                }
                style={({ pressed }) => [{ opacity: pressed ? 0.88 : 1 }]}>
                <Card variant="elevated" style={styles.orderCard}>
                  <View style={styles.topRow}>
                    <Text style={[Typography.h3, { color: colors.text }]}>
                      {item.orderNumber}
                    </Text>
                    <Text style={[Typography.h3, { color: colors.primary }]}>
                      {formatPaiseToInr(item.totalInPaise)}
                    </Text>
                  </View>

                  <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                    {dateLabel} • {itemCount} {itemCount === 1 ? 'item' : 'items'}
                  </Text>

                  <View style={styles.badges}>
                    <OrderStatusBadge
                      label={`Order: ${item.orderStatus}`}
                      tone={getOrderTone(item.orderStatus)}
                    />
                    <OrderStatusBadge
                      label={`Payment: ${item.paymentStatus}`}
                      tone={getPaymentTone(item.paymentStatus)}
                    />
                  </View>
                </Card>
              </Pressable>
            );
          }}
          ListFooterComponent={
            ordersQuery.isFetchingNextPage ? (
              <View style={styles.footerLoader}>
                <ActivityIndicator size="small" color={colors.primary} />
              </View>
            ) : undefined
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
    paddingBottom: 0,
  },
  listContent: {
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  orderCard: {
    gap: Spacing.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
  },
  footerLoader: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
  },
});
