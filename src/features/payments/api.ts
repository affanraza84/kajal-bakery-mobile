import { apiClient } from '@/services/api';
import type {
  RazorpayPaymentOrder,
  VerifyRazorpayPaymentInput,
  VerifyRazorpayPaymentResponse,
} from './types';

export async function createRazorpayOrder(orderId: string): Promise<RazorpayPaymentOrder> {
  return apiClient.post<RazorpayPaymentOrder>(
    '/api/v1/payments/razorpay/order',
    { orderId },
    { requiresAuth: true }
  );
}

export async function verifyRazorpayPayment(
  input: VerifyRazorpayPaymentInput
): Promise<VerifyRazorpayPaymentResponse> {
  return apiClient.post<VerifyRazorpayPaymentResponse>(
    '/api/v1/payments/razorpay/verify',
    input,
    { requiresAuth: true }
  );
}
