import crypto from "crypto";
import type {
  CheckoutSession,
  CreateCheckoutInput,
  ParsedWebhookEvent,
  PaymentGatewayAdapter,
  TenantGatewayConfig,
  VerifiedPayment,
} from "../types";

export class ManualAdapter implements PaymentGatewayAdapter {
  readonly provider = "manual" as const;

  async createCheckout(
    config: TenantGatewayConfig,
    input: CreateCheckoutInput
  ): Promise<CheckoutSession> {
    return {
      provider: this.provider,
      reference: input.reference,
      requiresManualConfirmation: true,
      instructions: {
        bankName: config.metadata?.bankName ?? "Configured at Frontdesk",
        accountNumber: config.metadata?.accountNumber ?? "",
        accountName: config.metadata?.accountName ?? "",
        reference: input.reference,
      },
    };
  }

  async verifyPayment(
    _config: TenantGatewayConfig,
    reference: string
  ): Promise<VerifiedPayment> {
    return {
      provider: this.provider,
      reference,
      status: "pending",
      amountMinor: 0,
      currency: "NGN",
    };
  }

  verifyWebhookSignature(): boolean {
    return false;
  }

  parseWebhook(rawBody: string): ParsedWebhookEvent {
    const payload = JSON.parse(rawBody);
    return {
      eventId: String(payload?.eventId || crypto.randomUUID()),
      eventType: "manual.updated",
      reference: payload?.reference,
      status: payload?.status,
      raw: payload,
    };
  }
}