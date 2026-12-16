import { useMutation, useQueryClient } from '@tanstack/react-query';

import { cartKeys } from '@/features/cart';
import { createRazorpayOrder, verifyRazorpayPayment } from './api';
import type { VerifyRazorpayPaymentInput } from './types';

export function useCreateRazorpayOrderMutation() {
  return useMutation({
    mutationFn: (orderId: string) => createRazorpayOrder(orderId),
  });
}

export function useVerifyPaymentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: VerifyRazorpayPaymentInput) => verifyRazorpayPayment(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: cartKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}
