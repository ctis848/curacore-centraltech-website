import { FlutterwaveAdapter } from "./adapters/flutterwave";
import { ManualAdapter } from "./adapters/manual";
import { PaystackAdapter } from "./adapters/paystack";
import { StripeAdapter } from "./adapters/stripe";
import type { PaymentGatewayAdapter, PaymentProvider } from "./types";

const adapters: Record<PaymentProvider, PaymentGatewayAdapter> = {
  paystack: new PaystackAdapter(),
  flutterwave: new FlutterwaveAdapter(),
  stripe: new StripeAdapter(),
  manual: new ManualAdapter(),
};

export function getPaymentAdapter(provider: PaymentProvider): PaymentGatewayAdapter {
  const adapter = adapters[provider];
  if (!adapter) {
    throw new Error(`Unsupported payment gateway provider: ${provider}`);
  }
  return adapter;
}