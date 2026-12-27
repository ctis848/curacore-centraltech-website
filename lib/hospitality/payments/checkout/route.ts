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
  const callbackUrl = String(body?.callbackUrl || "").trim();
  const requestedProvider = body?.provider as PaymentProvider | undefined;

  if (!tenantId || !bookingId || amountMinor <= 0 || !customerEmail || !callbackUrl) {
    return NextResponse.json({ error: "Invalid checkout payload." }, { status: 400 });
  }

  let query = supabaseAdmin
    .schema("hospitality")
    .from("payment_gateway_configs")
    .select("*")
    .eq("tenant_id", tenantId)
    .eq("is_enabled", true);

  if (requestedProvider) {
    query = query.eq("provider", requestedProvider);
  } else {
    query = query.eq("is_default", true);
  }

  const { data: cfgRow, error } = await query.maybeSingle();
  if (error || !cfgRow) {
    return NextResponse.json(
      { error: "No enabled payment gateway configured for this tenant." },
      { status: 400 }
    );
  }

  const provider = cfgRow.provider as PaymentProvider;
  const adapter = getPaymentAdapter(provider);

  const reference =
    typeof body?.reference === "string" && body.reference.trim()
      ? body.reference.trim()
      : `hosp_${tenantId}_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

  const session = await adapter.createCheckout(
    {
      tenantId,
      provider,
      mode: cfgRow.mode,
      publicKey: cfgRow.public_key,
      secretKey: cfgRow.encrypted_secret_key
        ? decryptSecret(cfgRow.encrypted_secret_key)
        : null,
      webhookSecret: cfgRow.encrypted_webhook_secret
        ? decryptSecret(cfgRow.encrypted_webhook_secret)
        : null,
      metadata: cfgRow.metadata ?? {},
    },
    {
      bookingId,
      tenantId,
      reference,
      amountMinor,
      currency,
      customerEmail,
      callbackUrl,
      metadata: { bookingId, tenantId, reference },
    }
  );

  return NextResponse.json({ ok: true, reference, session });
}