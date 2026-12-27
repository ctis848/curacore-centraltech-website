import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const DEFAULT_GRACE_DAYS = 7;
const MAX_OFFLINE_RECEIPT_DAYS = 14;

type BillingModel = "ANNUAL" | "PERPETUAL";

function signReceipt(payload: Record<string, unknown>): string {
  const secret = process.env.LICENSE_SIGNING_SECRET;
  if (!secret) {
    throw new Error("Missing LICENSE_SIGNING_SECRET environment variable.");
  }

  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", secret)
    .update(encoded)
    .digest("base64url");

  return `${encoded}.${sig}`;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);

  const licenseKey = String(body?.licenseKey || "").trim();
  const machineFingerprint = String(body?.machineFingerprint || "").trim();
  const machineLabel = body?.machineLabel
    ? String(body.machineLabel).trim()
    : null;
  const appVersion = body?.appVersion ? String(body.appVersion).trim() : null;

  if (!licenseKey || !machineFingerprint) {
    return NextResponse.json(
      {
        valid: false,
        reason: "MISSING_FIELDS",
        message: "licenseKey and machineFingerprint are required.",
      },
      { status: 400 }
    );
  }

  const { data: license, error: licErr } = await supabaseAdmin
    .from("licenses")
    .select(
      "id, license_key, company_id, company_name, product_name, seat_limit, status, billing_model, grace_days, expires_at"
    )
    .eq("license_key", licenseKey)
    .maybeSingle();

  if (licErr) {
    return NextResponse.json(
      { valid: false, reason: "DB_ERROR", message: licErr.message },
      { status: 500 }
    );
  }

  if (!license) {
    return NextResponse.json(
      { valid: false, reason: "NOT_FOUND", message: "License key not found." },
      { status: 404 }
    );
  }

  const billingModel: BillingModel =
    license.billing_model === "PERPETUAL" ? "PERPETUAL" : "ANNUAL";

  if (license.status === "REVOKED") {
    return NextResponse.json(
      {
        valid: false,
        reason: "LICENSE_REVOKED",
        billingModel,
        message: "This license has been revoked. Contact CentralCore support.",
      },
      { status: 403 }
    );
  }

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const graceDays =
    typeof license.grace_days === "number" && license.grace_days >= 0
      ? license.grace_days
      : DEFAULT_GRACE_DAYS;

  let renewalState: "PERPETUAL" | "ACTIVE" | "GRACE_PERIOD" = "PERPETUAL";
  let graceDeadlineMs = nowMs + MAX_OFFLINE_RECEIPT_DAYS * 24 * 60 * 60 * 1000;

  if (billingModel === "ANNUAL") {
    if (!license.expires_at) {
      return NextResponse.json(
        {
          valid: false,
          reason: "RENEWAL_REQUIRED",
          billingModel,
          expiresAt: null,
          message:
            "Annual license has no active renewal date. Complete renewal payment to resume.",
        },
        { status: 402 }
      );
    }

    const expiresMs = new Date(license.expires_at).getTime();
    const renewalGraceEndMs = expiresMs + graceDays * 24 * 60 * 60 * 1000;

    if (nowMs > renewalGraceEndMs) {
      return NextResponse.json(
        {
          valid: false,
          reason: "RENEWAL_REQUIRED",
          billingModel,
          expiresAt: license.expires_at,
          graceDays,
          message:
            "Annual license renewal is overdue. Pay the renewal fee to unlock the EMR Windows app.",
        },
        { status: 402 }
      );
    }

    if (nowMs > expiresMs) {
      renewalState = "GRACE_PERIOD";
    } else {
      renewalState = "ACTIVE";
    }

    graceDeadlineMs = Math.min(graceDeadlineMs, renewalGraceEndMs);
  }

  const { data: activeRows, error: actErr } = await supabaseAdmin
    .from("license_activations")
    .select("id, machine_fingerprint, state")
    .eq("license_id", license.id)
    .eq("state", "ACTIVE");

  if (actErr) {
    return NextResponse.json(
      { valid: false, reason: "DB_ERROR", message: actErr.message },
      { status: 500 }
    );
  }

  const activations = activeRows ?? [];
  const existing = activations.find(
    (row) => row.machine_fingerprint === machineFingerprint
  );

  if (existing) {
    await supabaseAdmin
      .from("license_activations")
      .update({
        last_seen_at: nowIso,
        app_version: appVersion ?? undefined,
        machine_label: machineLabel ?? undefined,
      })
      .eq("id", existing.id);
  } else {
    if (activations.length >= license.seat_limit) {
      return NextResponse.json(
        {
          valid: false,
          reason: "MACHINE_MISMATCH",
          billingModel,
          message:
            "This license is bound to another machine. Submit a crash-transfer request to move it.",
        },
        { status: 409 }
      );
    }

    const { error: insErr } = await supabaseAdmin
      .from("license_activations")
      .insert({
        license_id: license.id,
        machine_fingerprint: machineFingerprint,
        machine_label: machineLabel,
        app_version: appVersion,
        state: "ACTIVE",
        activated_at: nowIso,
        last_seen_at: nowIso,
      });

    if (insErr) {
      return NextResponse.json(
        { valid: false, reason: "DB_ERROR", message: insErr.message },
        { status: 500 }
      );
    }
  }

  const graceUntil = new Date(graceDeadlineMs).toISOString();

  let receipt: string | null = null;
  try {
    receipt = signReceipt({
      licenseId: license.id,
      licenseKey: license.license_key,
      machineFingerprint,
      productName: license.product_name,
      billingModel,
      renewalState,
      expiresAt: license.expires_at,
      graceUntil,
      verifiedAt: nowIso,
    });
  } catch {
    receipt = null;
  }

  return NextResponse.json({
    valid: true,
    licenseId: license.id,
    companyId: license.company_id ?? null,
    companyName: license.company_name,
    productName: license.product_name,
    billingModel,
    renewalState,
    expiresAt: license.expires_at,
    graceUntil,
    receipt,
  });
}