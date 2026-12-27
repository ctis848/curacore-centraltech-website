import crypto from "crypto";
import { timingSafeEqualHex } from "../crypto";
import type {
  CheckoutSession,
  CreateCheckoutInput,
  ParsedWebhookEvent,
  PaymentGatewayAdapter,
  TenantGatewayConfig,
  VerifiedPayment,
} from "../types";

export class PaystackAdapter implements PaymentGatewayAdapter {
  readonly provider = "paystack" as const;

  async createCheckout(
    config: TenantGatewayConfig,
    input: CreateCheckoutInput
  ): Promise<CheckoutSession> {
    if (!config.secretKey) {
      throw new Error("Paystack secret key is not configured for this tenant.");
    }

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: input.customerEmail,
        amount: input.amountMinor,
        currency: input.currency,
        reference: input.reference,
        callback_url: input.callbackUrl,
        metadata: {
          tenant_id: input.tenantId,
          booking_id: input.bookingId,
          ...(input.metadata ?? {}),
        },
      }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.status || !data?.data?.authorization_url) {
      throw new Error(
        data?.message || `Paystack initialize failed (${res.status}).`
      );
    }

    return {
      provider: this.provider,
      reference: data.data.reference || input.reference,
      checkoutUrl: data.data.authorization_url,
    };
  }

  async verifyPayment(
    config: TenantGatewayConfig,
    reference: string
  ): Promise<VerifiedPayment> {
    if (!config.secretKey) {
      throw new Error("Paystack secret key is not configured for this tenant.");
    }

    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${config.secretKey}` },
        cache: "no-store",
      }
    );
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.status || !data?.data) {
      throw new Error(data?.message || `Paystack verify failed (${res.status}).`);
    }

    const tx = data.data;
    const status =
      tx.status === "success"
        ? "paid"
        : tx.status === "failed"
          ? "failed"
          : "pending";

    return {
      provider: this.provider,
      reference: tx.reference,
      status,
      amountMinor: Number(tx.amount || 0),
      currency: String(tx.currency || "NGN").toUpperCase(),
      paidAt: tx.paid_at || undefined,
      raw: tx,
    };
  }

  verifyWebhookSignature(
    config: TenantGatewayConfig,
    rawBody: string,
    headers: Headers
  ): boolean {
    const secret = config.webhookSecret || config.secretKey;
    const signature = headers.get("x-paystack-signature") || "";
    if (!secret || !signature) return false;
    const computed = crypto
      .createHmac("sha512", secret)
      .update(rawBody)
      .digest("hex");
    return timingSafeEqualHex(computed, signature);
  }

  parseWebhook(rawBody: string): ParsedWebhookEvent {
    const payload = JSON.parse(rawBody);
    const eventType = String(payload?.event || "unknown");
    const data = payload?.data ?? {};
    const status =
      eventType === "charge.success"
        ? "paid"
        : eventType === "charge.failed"
          ? "failed"
          : undefined;

    return {
      eventId: String(data?.id ?? data?.reference ?? crypto.randomUUID()),
      eventType,
      reference: data?.reference ? String(data.reference) : undefined,
      status,
      amountMinor: data?.amount !== undefined ? Number(data.amount) : undefined,
      currency: data?.currency ? String(data.currency).toUpperCase() : undefined,
      raw: payload,
    };
  }
}