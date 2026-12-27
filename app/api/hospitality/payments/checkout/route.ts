import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { decryptSecret } from "@/lib/hospitality/payments/crypto";
import { getPaymentAdapter } from "@/lib/hospitality/payments/registry";
import type { PaymentProvider } from "@/lib/hospitality/payments/types";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const tenantId = String(body?.tenantId || "").trim();
  const bookingId = String(body?.bookingId || "").trim();
  const amountMinor = Number(body?.amountMinor || 0);
  const currency = String(body?.currency || "NGN").trim().toUpperCase();
  const customerEmail = String(body?.customerEmail || "").trim();
  const customerName = body?.customerName ? String(body.customerName).trim() : undefined;
  const callbackUrl = String(body?.callbackUrl || "").trim();
  const cancelUrl = body?.cancelUrl ? String(body.cancelUrl).trim() : undefined;
  const requestedProvider = body?.provider as PaymentProvider | undefined;

  if (!tenantId || !bookingId || !Number.isInteger(amountMinor) || amountMinor <= 0 || !customerEmail || !callbackUrl) {
    return NextResponse.json({ error: "Invalid checkout payload." }, { status: 400 });
  }

  let query = supabaseAdmin
    .schema("hospitality")
    .from("payment_gateway_configs")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("is_enabled", true);

  query = requestedProvider
    ? query.eq("provider", requestedProvider)
    : query.eq("is_default", true);

  const { data: cfgRow, error: cfgErr } = await query.maybeSingle();
  if (cfgErr || !cfgRow) {
    return NextResponse.json(
      { error: "No enabled payment gateway configured for this tenant." },
      { status: 400 }
    );
  }

  const provider = cfgRow.provider as PaymentProvider;
  const adapter = getPaymentAdapter(provider);
  const reference = `hosp_${tenantId}_${bookingId}_${crypto.randomBytes(4).toString("hex")}`;

  const config = {
    tenantId,
    provider,
    mode: cfgRow.mode,
    publicKey: cfgRow.public_key,
    secretKey: cfgRow.encrypted_secret_key ? decryptSecret(cfgRow.encrypted_secret_key) : null,
    webhookSecret: cfgRow.encrypted_webhook_secret ? decryptSecret(cfgRow.encrypted_webhook_secret) : null,
    metadata: cfgRow.metadata ?? {},
  };

  const session = await adapter.createCheckout(config, {
    tenantId,
    bookingId,
    reference,
    amountMinor,
    currency,
    customerEmail,
    customerName,
    callbackUrl,
    cancelUrl,
    metadata: { tenant_id: tenantId, booking_id: bookingId },
  });

  const { error: txErr } = await supabaseAdmin
    .schema("hospitality")
    .from("payment_transactions")
    .insert({
      tenant_id: tenantId,
      booking_id: bookingId,
      provider,
      mode: cfgRow.mode,
      reference: session.reference,
      amount_minor: amountMinor,
      currency,
      status: "pending",
      checkout_url: session.checkoutUrl ?? null,
    });

  if (txErr) {
    return NextResponse.json({ error: txErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, session });
}