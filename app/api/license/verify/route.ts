import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const DEFAULT_GRACE_DAYS = 7;
const MAX_OFFLINE_RECEIPT_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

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

function normalizeActivatedAt(raw: unknown, fallbackIso: string): string {
  if (typeof raw !== "string" || !raw.trim()) return fallbackIso;
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return fallbackIso;
  const nowMs = Date.now();
  const minAllowedMs = nowMs - 365 * MS_PER_DAY;
  if (parsed.getTime() > nowMs || parsed.getTime() < minAllowedMs) {
    return fallbackIso;
  }
  return parsed.toISOString();
}

async function resolveAnnualDueDate(license: {
  id: string;
  client_id: string | null;
  user_id?: string | null;
  expires_at: string | null;
}): Promise<string | null> {
  if (license.expires_at) {
    return license.expires_at;
  }

  // Fallback to client portal renewal date if licenses.expires_at is empty
  if (license.client_id) {
    const { data: invoice, error } = await supabaseAdmin
      .from("invoices")
      .select("due_date, status")
      .eq("client_id", license.client_id)
      .neq("status", "PAID")
      .order("due_date", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (!error && invoice?.due_date) {
      return String(invoice.due_date);
    }
  }

  return null;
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
      "id, license_key, client_id, user_id, plan, quantity, status, billing_model, expires_at"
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
    String(license.billing_model || "").toUpperCase() === "PERPETUAL"
      ? "PERPETUAL"
      : "ANNUAL";
  const licenseStatus = String(license.status || "").toUpperCase();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  // 1. Queued deactivation takes effect as soon as this machine checks in online
  const { data: machineQueuedRow } = await supabaseAdmin
    .from("license_activations")
    .select("id, state, pending_deactivation")
    .eq("license_id", license.id)
    .eq("machine_fingerprint", machineFingerprint)
    .eq("pending_deactivation", true)
    .maybeSingle();

  const { data: anyQueuedRows } = await supabaseAdmin
    .from("license_activations")
    .select("id")
    .eq("license_id", license.id)
    .eq("pending_deactivation", true);

  if (machineQueuedRow || (anyQueuedRows && anyQueuedRows.length > 0)) {
    if (machineQueuedRow) {
      await supabaseAdmin
        .from("license_activations")
        .update({
          state: "RELEASED",
          pending_deactivation: false,
          released_at: nowIso,
          last_seen_at: nowIso,
        })
        .eq("id", machineQueuedRow.id);
    }

    await supabaseAdmin
      .from("license_activations")
      .update({
        pending_deactivation: false,
        released_at: nowIso,
      })
      .eq("license_id", license.id)
      .eq("pending_deactivation", true);

    await supabaseAdmin
      .from("licenses")
      .update({ status: "REVOKED" })
      .eq("id", license.id);

    return NextResponse.json(
      {
        valid: false,
        deactivated: true,
        reason: "LICENSE_DEACTIVATED",
        billingModel,
        message:
          "This license has been deactivated by CentralCore Admin and is now locked.",
      },
      { status: 403 }
    );
  }

  // 2. Manual admin deactivation / revocation
  if (licenseStatus === "REVOKED" || licenseStatus === "DEACTIVATED") {
    return NextResponse.json(
      {
        valid: false,
        deactivated: true,
        reason: "LICENSE_REVOKED",
        billingModel,
        message: "This license has been revoked. Contact CentralCore support.",
      },
      { status: 403 }
    );
  }

  const graceDays = DEFAULT_GRACE_DAYS;
  const seatLimit =
    typeof license.quantity === "number" && license.quantity > 0
      ? license.quantity
      : 1;
  const productName = license.plan || "CentralCore EMR";

  // 3. Annual license due-date / renewal check before recording/updating machine telemetry
  let effectiveExpiresAt = license.expires_at;
  let renewalState: "PERPETUAL" | "ACTIVE" | "GRACE_PERIOD" = "PERPETUAL";
  let graceDeadlineMs = nowMs + MAX_OFFLINE_RECEIPT_DAYS * MS_PER_DAY;
  let daysUntilExpiry: number | null = null;

  if (billingModel === "ANNUAL") {
    effectiveExpiresAt = await resolveAnnualDueDate(license);

    if (!effectiveExpiresAt) {
      return NextResponse.json(
        {
          valid: false,
          deactivated: false,
          reason: "RENEWAL_REQUIRED",
          billingModel,
          expiresAt: null,
          graceDays,
          message:
            "Annual license has no active renewal date. Complete renewal payment on the client portal to resume.",
        },
        { status: 402 }
      );
    }

    const expiresMs = new Date(effectiveExpiresAt).getTime();
    if (Number.isNaN(expiresMs)) {
      return NextResponse.json(
        {
          valid: false,
          deactivated: false,
          reason: "RENEWAL_REQUIRED",
          billingModel,
          expiresAt: effectiveExpiresAt,
          graceDays,
          message:
            "Annual license renewal date is invalid. Contact CentralCore support.",
        },
        { status: 402 }
      );
    }

    const renewalGraceEndMs = expiresMs + graceDays * MS_PER_DAY;
    daysUntilExpiry = Math.ceil((expiresMs - nowMs) / MS_PER_DAY);

    if (nowMs > renewalGraceEndMs) {
      return NextResponse.json(
        {
          valid: false,
          deactivated: false,
          reason: "RENEWAL_REQUIRED",
          billingModel,
          expiresAt: effectiveExpiresAt,
          graceDays,
          daysUntilExpiry,
          message:
            "Annual license renewal is overdue. Pay the renewal fee on the client portal to unlock the EMR Windows app.",
        },
        { status: 402 }
      );
    }

    renewalState = nowMs > expiresMs ? "GRACE_PERIOD" : "ACTIVE";
    graceDeadlineMs = Math.min(graceDeadlineMs, renewalGraceEndMs);
  }

  let companyName: string | null = null;
  if (license.client_id) {
    const { data: company } = await supabaseAdmin
      .from("companies")
      .select("name")
      .eq("id", license.client_id)
      .maybeSingle();
    companyName = company?.name ?? null;
  }

  // 4. Active license machine telemetry (only for active, non-overdue licenses)
  const { data: activeRows, error: actErr } = await supabaseAdmin
    .from("license_activations")
    .select("id, machine_fingerprint, state, activated_at")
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

  let activationId: string;

  if (existing) {
    activationId = existing.id;
    const updatePayload: Record<string, unknown> = { last_seen_at: nowIso };
    if (appVersion) updatePayload.app_version = appVersion;
    if (machineLabel) updatePayload.machine_label = machineLabel;

    await supabaseAdmin
      .from("license_activations")
      .update(updatePayload)
      .eq("id", existing.id);
  } else {
    if (activations.length >= seatLimit) {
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

    const activatedAtIso = normalizeActivatedAt(body?.activatedAt, nowIso);

    const { data: inserted, error: insErr } = await supabaseAdmin
      .from("license_activations")
      .insert({
        license_id: license.id,
        machine_fingerprint: machineFingerprint,
        machine_label: machineLabel,
        app_version: appVersion,
        state: "ACTIVE",
        pending_deactivation: false,
        activated_at: activatedAtIso,
        last_seen_at: nowIso,
      })
      .select("id")
      .single();

    if (insErr || !inserted) {
      return NextResponse.json(
        {
          valid: false,
          reason: "DB_ERROR",
          message: insErr?.message || "Failed to record machine activation.",
        },
        { status: 500 }
      );
    }

    activationId = inserted.id;
  }

  const graceUntil = new Date(graceDeadlineMs).toISOString();

  let receipt: string | null = null;
  try {
    receipt = signReceipt({
      licenseId: license.id,
      activationId,
      licenseKey: license.license_key,
      machineFingerprint,
      productName,
      billingModel,
      renewalState,
      expiresAt: effectiveExpiresAt,
      graceUntil,
      verifiedAt: nowIso,
    });
  } catch {
    receipt = null;
  }

  return NextResponse.json({
    valid: true,
    licenseId: license.id,
    activationId,
    clientId: license.client_id ?? null,
    companyName,
    productName,
    billingModel,
    renewalState,
    expiresAt: effectiveExpiresAt,
    graceDays,
    daysUntilExpiry,
    graceUntil,
    receipt,
  });
}