export type PaymentProvider = "paystack" | "flutterwave" | "stripe" | "manual";
export type GatewayMode = "test" | "live";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface TenantGatewayConfig {
  tenantId: string;
  provider: PaymentProvider;
  mode: GatewayMode;
  publicKey?: string | null;
  secretKey?: string | null;
  webhookSecret?: string | null;
  metadata?: Record<string, unknown>;
}

export interface CreateCheckoutInput {
  bookingId: string;
  tenantId: string;
  reference: string;
  amountMinor: number;
  currency: string;
  customerEmail: string;
  customerName?: string;
  callbackUrl: string;
  cancelUrl?: string;
  metadata?: Record<string, string>;
}

export interface CheckoutSession {
  provider: PaymentProvider;
  reference: string;
  checkoutUrl?: string;
  requiresManualConfirmation?: boolean;
  instructions?: Record<string, unknown>;
}

export interface VerifiedPayment {
  provider: PaymentProvider;
  reference: string;
  eventId?: string;
  status: PaymentStatus;
  amountMinor: number;
  currency: string;
  paidAt?: string;
  raw?: unknown;
}

export interface ParsedWebhookEvent {
  eventId: string;
  eventType: string;
  reference?: string;
  status?: PaymentStatus;
  amountMinor?: number;
  currency?: string;
  raw: unknown;
}

export interface PaymentGatewayAdapter {
  readonly provider: PaymentProvider;
  createCheckout(
    config: TenantGatewayConfig,
    input: CreateCheckoutInput
  ): Promise<CheckoutSession>;
  verifyPayment(
    config: TenantGatewayConfig,
    reference: string
  ): Promise<VerifiedPayment>;
  verifyWebhookSignature(
    config: TenantGatewayConfig,
    rawBody: string,
    headers: Headers
  ): boolean;
  parseWebhook(rawBody: string): ParsedWebhookEvent;
}