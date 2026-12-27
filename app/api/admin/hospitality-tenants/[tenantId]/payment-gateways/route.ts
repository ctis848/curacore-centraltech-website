import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { encryptSecret } from "@/lib/hospitality/payments/crypto";
import type { GatewayMode, PaymentProvider } from "@/lib/hospitality/payments/types";

const VALID_PROVIDERS = new Set<PaymentProvider>([
  "paystack",
  "flutterwave",
  "stripe",
  "manual",
]);

export async function GET(
  _req: Request,
  context: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await context.params;
  const { data, error } = await supabaseAdmin
    .schema("hospitality")
    .from("payment_gateway_configs")
    .select(
      "id, tenant_id, provider, mode, is_enabled, is_default, public_key, encrypted_secret_key, encrypted_webhook_secret, supported_currencies, metadata, updated_at"
    )
    .eq("tenant_id", tenantId)
    .order("provider");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const sanitized = (data ?? []).map((row) => ({
    id: row.id,
    tenantId: row.tenant_id,
    provider: row.provider,
    mode: row.mode,
    isEnabled: row.is_enabled,
    isDefault: row.is_default,
    publicKey: row.public_key,
    hasSecretKey: Boolean(row.encrypted_secret_key),
    hasWebhookSecret: Boolean(row.encrypted_webhook_secret),
    supportedCurrencies: row.supported_currencies,
    metadata: row.metadata,
    updatedAt: row.updated_at,
  }));

  return NextResponse.json({ tenantId, gateways: sanitized });
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await context.params;
  const body = await req.json().catch(() => null);
  const provider = String(body?.provider || "").trim() as PaymentProvider;

  if (!VALID_PROVIDERS.has(provider)) {
    return NextResponse.json({ error: "Invalid payment provider." }, { status: 400 });
  }

  const mode: GatewayMode = body?.mode === "live" ? "live" : "test";
  const isEnabled = Boolean(body?.isEnabled);
  const isDefault = isEnabled && Boolean(body?.isDefault);
  const publicKey = body?.publicKey !== undefined ? String(body.publicKey).trim() : null;
  const currencies = Array.isArray(body?.supportedCurrencies) && body.supportedCurrencies.length > 0
    ? body.supportedCurrencies.map((c: unknown) => String(c).toUpperCase().trim())
    : ["NGN"];
  const metadata = typeof body?.metadata === "object" && body?.metadata !== null ? body.metadata : {};

  const { data: existing } = await supabaseAdmin
    .schema("hospitality")
    .from("payment_gateway_configs")
    .select("encrypted_secret_key, encrypted_webhook_secret")
    .eq("tenant_id", tenantId)
    .eq("provider", provider)
    .maybeSingle();

  const encryptedSecretKey =
    typeof body?.secretKey === "string" && body.secretKey.trim().length > 0
      ? encryptSecret(body.secretKey.trim())
      : existing?.encrypted_secret_key ?? null;

  const encryptedWebhookSecret =
    typeof body?.webhookSecret === "string" && body.webhookSecret.trim().length > 0
      ? encryptSecret(body.webhookSecret.trim())
      : existing?.encrypted_webhook_secret ?? null;

  if (isDefault) {
    await supabaseAdmin
      .schema("hospitality")
      .from("payment_gateway_configs")
      .update({ is_default: false })
      .eq("tenant_id", tenantId);
  }

  const { data, error } = await supabaseAdmin
    .schema("hospitality")
    .from("payment_gateway_configs")
    .upsert(
      {
        tenant_id: tenantId,
        provider,
        mode,
        is_enabled: isEnabled,
        is_default: isDefault,
        public_key: publicKey,
        encrypted_secret_key: encryptedSecretKey,
        encrypted_webhook_secret: encryptedWebhookSecret,
        supported_currencies: currencies,
        metadata,
      },
      { onConflict: "tenant_id,provider" }
    )
    .select("id, tenant_id, provider, mode, is_enabled, is_default, public_key, supported_currencies, metadata, updated_at")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabaseAdmin
    .schema("hospitality")
    .from("audit_logs")
    .insert({
      tenant_id: tenantId,
      action: "PAYMENT_GATEWAY_UPDATED",
      resource_type: "payment_gateway_config",
      resource_id: provider,
      metadata: { mode, isEnabled, isDefault },
    });

  return NextResponse.json({ ok: true, gateway: data });
}