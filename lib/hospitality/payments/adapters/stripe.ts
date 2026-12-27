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

export class StripeAdapter implements PaymentGatewayAdapter {
  readonly provider = "stripe" as const;

  async createCheckout(
    config: TenantGatewayConfig,
    input: CreateCheckoutInput
  ): Promise<CheckoutSession> {
    if (!config.secretKey) {
      throw new Error("Stripe secret key is not configured for this tenant.");
    }

    const params = new URLSearchParams({
      mode: "payment",
      success_url: `${input.callbackUrl}?ref=${encodeURIComponent(input.reference)}`,
      cancel_url: input.cancelUrl || input.callbackUrl,
      customer_email: input.customerEmail,
      client_reference_id: input.reference,
      "line_items[0][price_data][currency]": input.currency.toLowerCase(),
      "line_items[0][price_data][product_data][name]": `Booking ${input.bookingId}`,
      "line_items[0][price_data][unit_amount]": String(input.amountMinor),
      "line_items[0][quantity]": "1",
      "metadata[tenant_id]": input.tenantId,
      "metadata[booking_id]": input.bookingId,
      "metadata[reference]": input.reference,
    });

    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.secretKey}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: params.toString(),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.url) {
      throw new Error(
        data?.error?.message || `Stripe checkout failed (${res.status}).`
      );
    }

    return {
      provider: this.provider,
      reference: input.reference,
      checkoutUrl: data.url,
    };
  }

  async verifyPayment(
    config: TenantGatewayConfig,
    reference: string
  ): Promise<VerifiedPayment> {
    if (!config.secretKey) {
      throw new Error("Stripe secret key is not configured for this tenant.");
    }

    const res = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${config.secretKey}` },
        cache: "no-store",
      }
    );
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.id) {
      throw new Error(data?.error?.message || `Stripe verify failed (${res.status}).`);
    }

    const status =
      data.payment_status === "paid"
        ? "paid"
        : data.status === "expired"
          ? "failed"
          : "pending";

    return {
      provider: this.provider,
      reference,
      status,
      amountMinor: Number(data.amount_total || 0),
      currency: String(data.currency || "USD").toUpperCase(),
      raw: data,
    };
  }

  verifyWebhookSignature(
    config: TenantGatewayConfig,
    rawBody: string,
    headers: Headers
  ): boolean {
    const secret = config.webhookSecret || "";
    const sigHeader = headers.get("stripe-signature") || "";
    if (!secret || !sigHeader) return false;

    const parts = Object.fromEntries(
      sigHeader.split(",").map((kv) => {
        const [k, v] = kv.split("=");
        return [k?.trim(), v?.trim()];
      })
    );
    const timestamp = parts.t;
    const v1 = parts.v1;
    if (!timestamp || !v1) return false;

    const signedPayload = `${timestamp}.${rawBody}`;
    const expected = crypto
      .createHmac("sha256", secret)
      .update(signedPayload)
      .digest("hex");
    return timingSafeEqualHex(expected, v1);
  }

  parseWebhook(rawBody: string): ParsedWebhookEvent {
    const event = JSON.parse(rawBody);
    const obj = event?.data?.object ?? {};
    const eventType = String(event?.type || "unknown");
    const reference =
      obj?.metadata?.reference || obj?.client_reference_id || obj?.id;

    const status =
      eventType === "checkout.session.completed" ||
      eventType === "payment_intent.succeeded"
        ? "paid"
        : eventType === "checkout.session.expired" ||
            eventType === "payment_intent.payment_failed"
          ? "failed"
          : undefined;

    return {
      eventId: String(event?.id || crypto.randomUUID()),
      eventType,
      reference: reference ? String(reference) : undefined,
      status,
      amountMinor:
        obj?.amount_total !== undefined ? Number(obj.amount_total) : undefined,
      currency: obj?.currency ? String(obj.currency).toUpperCase() : undefined,
      raw: event,
    };
  }
}