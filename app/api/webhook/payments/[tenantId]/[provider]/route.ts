import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { decryptSecret } from "@/lib/hospitality/payments/crypto";
import { getPaymentAdapter } from "@/lib/hospitality/payments/registry";
import type { PaymentProvider } from "@/lib/hospitality/payments/types";

const VALID_PROVIDERS = new Set<PaymentProvider>([
  "paystack",
  "flutterwave",
  "stripe",
  "manual",
]);

export async function POST(
  req: Request,
  context: { params: Promise<{ tenantId: string; provider: string }> }
) {
  const { tenantId, provider: rawProvider } = await context.params;
  const provider = rawProvider as PaymentProvider;

  if (!VALID_PROVIDERS.has(provider) || provider === "manual") {
    return NextResponse.json({ error: "Unsupported webhook provider." }, { status: 400 });
  }

  const rawBody = await req.text();
  const { data: cfgRow, error: cfgErr } = await supabaseAdmin
    .schema("hospitality")
    .from("payment_gateway_configs")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("provider", provider)
    .maybeSingle();

  if (cfgErr || !cfgRow) {
    return NextResponse.json({ error: "Gateway config not found." }, { status: 404 });
  }

  const adapter = getPaymentAdapter(provider);
  const config = {
    tenantId,
    provider,
    mode: cfgRow.mode,
    publicKey: cfgRow.public_key,
    secretKey: cfgRow.encrypted_secret_key ? decryptSecret(cfgRow.encrypted_secret_key) : null,
    webhookSecret: cfgRow.encrypted_webhook_secret ? decryptSecret(cfgRow.encrypted_webhook_secret) : null,
    metadata: cfgRow.metadata ?? {},
  };

  if (!adapter.verifyWebhookSignature(config, rawBody, req.headers)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  const parsed = adapter.parseWebhook(rawBody);
  if (!parsed.reference || !parsed.status) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const verified = await adapter.verifyPayment(config, parsed.reference);
  const paidAt = verified.paidAt || new Date().toISOString();

  const { data: txRow } = await supabaseAdmin
    .schema("hospitality")
    .from("payment_transactions")
    .update({
      status: verified.status,
      provider_event_id: parsed.eventId,
      raw_payload: parsed.raw as Record<string, unknown>,
      paid_at: verified.status === "paid" ? paidAt : null,
    })
    .eq("tenant_id", tenantId)
    .eq("provider", provider)
    .eq("reference", verified.reference)
    .select("booking_id")
    .maybeSingle();

  if (verified.status === "paid") {
    const rawMeta =
      typeof parsed.raw === "object" && parsed.raw !== null
        ? (parsed.raw as { data?: { metadata?: Record<string, unknown>; customer?: { email?: string; name?: string } } })
        : undefined;
    const txMeta = rawMeta?.data?.metadata ?? {};
    const revenueType =
      txMeta.revenue_type === "REGISTRATION" ||
      txMeta.revenue_type === "RENEWAL" ||
      txMeta.revenue_type === "ADDON"
        ? txMeta.revenue_type
        : "LICENSE";

    await supabaseAdmin
      .from("financial_income_ledger")
      .upsert(
        {
          product_line: "HOSPITALITY",
          revenue_type: revenueType,
          tenant_id: tenantId,
          customer_name:
            typeof rawMeta?.data?.customer?.name === "string"
              ? rawMeta.data.customer.name
              : null,
          customer_email:
            typeof rawMeta?.data?.customer?.email === "string"
              ? rawMeta.data.customer.email
              : null,
          plan_code: typeof txMeta.plan_code === "string" ? txMeta.plan_code : null,
          license_code:
            typeof txMeta.license_code === "string" ? txMeta.license_code : null,
          provider,
          reference: verified.reference,
          amount_minor: verified.amountMinor,
          currency: verified.currency,
          status: "paid",
          paid_at: paidAt,
          metadata: {
            bookingId: txRow?.booking_id ?? txMeta.booking_id ?? null,
            eventId: parsed.eventId,
            mode: cfgRow.mode,
          },
        },
        { onConflict: "reference", ignoreDuplicates: true }
      );
  }

  await supabaseAdmin
    .schema("hospitality")
    .from("audit_logs")
    .insert({
      tenant_id: tenantId,
      action: `PAYMENT_${verified.status.toUpperCase()}`,
      resource_type: "payment_transaction",
      resource_id: verified.reference,
      metadata: {
        provider,
        eventId: parsed.eventId,
        amountMinor: verified.amountMinor,
        currency: verified.currency,
      },
    });

  return NextResponse.json({
    ok: true,
    reference: verified.reference,
    status: verified.status,
  });
}