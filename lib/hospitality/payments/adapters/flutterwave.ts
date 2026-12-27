import crypto from "crypto";
import type {
  CheckoutSession,
  CreateCheckoutInput,
  ParsedWebhookEvent,
  PaymentGatewayAdapter,
  TenantGatewayConfig,
  VerifiedPayment,
} from "../types";

export class FlutterwaveAdapter implements PaymentGatewayAdapter {
  readonly provider = "flutterwave" as const;

  async createCheckout(
    config: TenantGatewayConfig,
    input: CreateCheckoutInput
  ): Promise<CheckoutSession> {
    if (!config.secretKey) {
      throw new Error("Flutterwave secret key is not configured for this tenant.");
    }

    const majorAmount = Number((input.amountMinor / 100).toFixed(2));
    const res = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref: input.reference,
        amount: majorAmount,
        currency: input.currency,
        redirect_url: input.callbackUrl,
        customer: {
          email: input.customerEmail,
          name: input.customerName || input.customerEmail,
        },
        meta: {
          tenant_id: input.tenantId,
          booking_id: input.bookingId,
          ...(input.metadata ?? {}),
        },
      }),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || data?.status !== "success" || !data?.data?.link) {
      throw new Error(
        data?.message || `Flutterwave checkout failed (${res.status}).`
      );
    }

    return {
      provider: this.provider,
      reference: input.reference,
      checkoutUrl: data.data.link,
    };
  }

  async verifyPayment(
    config: TenantGatewayConfig,
    reference: string
  ): Promise<VerifiedPayment> {
    if (!config.secretKey) {
      throw new Error("Flutterwave secret key is not configured for this tenant.");
    }

    const res = await fetch(
      `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${config.secretKey}` },
        cache: "no-store",
      }
    );
    const data = await res.json().catch(() => null);
    if (!res.ok || data?.status !== "success" || !data?.data) {
      throw new Error(
        data?.message || `Flutterwave verify failed (${res.status}).`
      );
    }

    const tx = data.data;
    const status =
      tx.status === "successful"
        ? "paid"
        : tx.status === "failed"
          ? "failed"
          : "pending";

    return {
      provider: this.provider,
      reference: tx.tx_ref || reference,
      eventId: tx.id ? String(tx.id) : undefined,
      status,
      amountMinor: Math.round(Number(tx.amount || 0) * 100),
      currency: String(tx.currency || "NGN").toUpperCase(),
      paidAt: tx.created_at || undefined,
      raw: tx,
    };
  }

  verifyWebhookSignature(
    config: TenantGatewayConfig,
    _rawBody: string,
    headers: Headers
  ): boolean {
    const hash = headers.get("verif-hash") || "";
    const secret = config.webhookSecret || "";
    if (!secret || !hash) return false;
    const a = Buffer.from(hash, "utf8");
    const b = Buffer.from(secret, "utf8");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  parseWebhook(rawBody: string): ParsedWebhookEvent {
    const payload = JSON.parse(rawBody);
    const data = payload?.data ?? {};
    const eventType = String(payload?.event || "unknown");
    const status =
      data?.status === "successful"
        ? "paid"
        : data?.status === "failed"
          ? "failed"
          : undefined;

    return {
      eventId: String(data?.id ?? data?.tx_ref ?? crypto.randomUUID()),
      eventType,
      reference: data?.tx_ref ? String(data.tx_ref) : undefined,
      status,
      amountMinor:
        data?.amount !== undefined ? Math.round(Number(data.amount) * 100) : undefined,
      currency: data?.currency ? String(data.currency).toUpperCase() : undefined,
      raw: payload,
    };
  }
}