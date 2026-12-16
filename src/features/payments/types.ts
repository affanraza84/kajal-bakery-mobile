export interface RazorpayPaymentOrder {
  paymentId: string;
  paymentNumber: string;
  orderId: string;
  orderNumber: string;
  razorpayOrderId: string;
  amountInPaise: number;
  amountInRupees: number;
  currency: string;
  keyId: string;
  reused: boolean;
}

export interface VerifyRazorpayPaymentInput {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyRazorpayPaymentResponse {
  alreadyVerified: boolean;
  payment: {
    id: string;
    paymentNumber: string;
    status: string;
    amountInPaise: number;
    currency: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
  };
  order: {
    id: string;
    orderNumber: string;
    paymentStatus: string;
    orderStatus: string;
    totalInPaise: number;
  };
}
