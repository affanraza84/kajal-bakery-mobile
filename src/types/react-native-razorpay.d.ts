declare module 'react-native-razorpay' {
  export interface RazorpayCheckoutOptions {
    description?: string;
    image?: string;
    currency: string;
    key: string;
    amount: number | string;
    name: string;
    order_id: string;
    method?: 'upi' | 'card' | 'netbanking' | 'wallet' | 'emi';
    prefill?: {
      email?: string;
      contact?: string;
      name?: string;
      method?: 'upi' | 'card' | 'netbanking' | 'wallet';
    };
    config?: {
      display?: {
        blocks?: Record<
          string,
          {
            name: string;
            instruments: { method: string; flows?: string[] }[];
          }
        >;
        sequence?: string[];
        preferences?: {
          show_default_blocks?: boolean;
        };
      };
    };
    theme?: {
      color?: string;
    };
    notes?: Record<string, string>;
  }

  export interface RazorpayCheckoutSuccessResponse {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }

  export default class RazorpayCheckout {
    static open(
      options: RazorpayCheckoutOptions
    ): Promise<RazorpayCheckoutSuccessResponse>;
  }
}
