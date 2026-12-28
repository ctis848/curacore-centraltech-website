export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

function normalizeAccessId(input: string): string {
  return input.trim().toUpperCase();
}

function generateAccessId(): string {
  const partA = crypto.randomBytes(3).toString("hex").toUpperCase();
  const partB = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `HSP-${partA}-${partB}`;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawId = searchParams.get("accessId") || "";
    const accessId = normalizeAccessId(rawId);

    if (!/^HSP-[A-F0-9]{6}-[A-F0-9]{4}$/.test(accessId)) {
      return NextResponse.json(
        { ok: false, valid: false, error: "Invalid Hospitality ID format. Expected HSP-XXXXXX-XXXX." },
        { status: 400 }
      );
    }

    const db = supabaseAdmin.schema("hospitality");
    const { data, error } = await db
      .from("portal_access_ids")
      .select("access_id, payment_reference, contact_email, property_name, plan_code, status, expires_at")
      .eq("access_id", accessId)
      .maybeSingle();

    if (error) {
      console.error("GET /api/hospitality/access-id error:", error);
      return NextResponse.json(
        { ok: false, valid: false, error: "Unable to verify Hospitality ID right now." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { ok: false, valid: false, error: "Hospitality ID not found. Complete payment to generate one." },
        { status: 404 }
      );
    }

    const expired = Date.parse(data.expires_at) <= Date.now();
    if (data.status !== "ACTIVE" || expired) {
      return NextResponse.json(
        { ok: false, valid: false, error: "This Hospitality ID is inactive or expired." },
        { status: 403 }
      );
    }

    await db
      .from("portal_access_ids")
      .update({ last_verified_at: new Date().toISOString() })
      .eq("access_id", accessId);

    return NextResponse.json({
      ok: true,
      valid: true,
      access: {
        accessId: data.access_id,
        paymentReference: data.payment_reference,
        contactEmail: data.contact_email,
        propertyName: data.property_name,
        planCode: data.plan_code,
        status: data.status,
        expiresAt: data.expires_at,
      },
    });
  } catch (err) {
    console.error("GET /api/hospitality/access-id unexpected error:", err);
    return NextResponse.json(
      { ok: false, valid: false, error: "Server error verifying Hospitality ID." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const reference = String(body?.reference || "").trim();

    if (!reference) {
      return NextResponse.json(
        { ok: false, error: "Payment reference is required to generate a Hospitality ID." },
        { status: 400 }
      );
    }

    const db = supabaseAdmin.schema("hospitality");

    // Idempotency: return existing ID if already generated for this payment reference
    const { data: existing, error: existingErr } = await db
      .from("portal_access_ids")
      .select("access_id, payment_reference, contact_email, property_name, plan_code, status, expires_at")
      .eq("payment_reference", reference)
      .maybeSingle();

    if (existingErr) {
      console.error("ACCESS ID LOOKUP ERROR:", existingErr);
      return NextResponse.json(
        { ok: false, error: "Failed to check existing Hospitality ID." },
        { status: 500 }
      );
    }

    if (existing) {
      return NextResponse.json({
        ok: true,
        alreadyIssued: true,
        access: {
          accessId: existing.access_id,
          paymentReference: existing.payment_reference,
          contactEmail: existing.contact_email,
          propertyName: existing.property_name,
          planCode: existing.plan_code,
          status: existing.status,
          expiresAt: existing.expires_at,
        },
      });
    }

    // Verify successful payment with Paystack
    let verifiedEmail = String(body?.email || "").trim().toLowerCase();
    let verifiedProperty = String(body?.propertyName || "").trim();
    let verifiedPlan = String(body?.planCode || "STARTER").trim().toUpperCase();
    let paymentSucceeded = false;

    if (PAYSTACK_SECRET_KEY) {
      const verifyRes = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
          cache: "no-store",
        }
      );
      const verifyJson = await verifyRes.json().catch(() => null);
      const tx = verifyJson?.data;

      if (verifyRes.ok && verifyJson?.status && tx?.status === "success") {
        paymentSucceeded = true;
        verifiedEmail = String(tx?.customer?.email || verifiedEmail || "").trim().toLowerCase();
        verifiedProperty = String(tx?.metadata?.propertyName || tx?.metadata?.companyName || verifiedProperty || "Hospitality Property").trim();
        verifiedPlan = String(tx?.metadata?.plan || verifiedPlan || "STARTER").trim().toUpperCase();
      }
    } else {
      // Fallback check against public.payments when secret key is not configured in local dev
      const { data: paymentRow } = await supabaseAdmin
        .from("payments")
        .select("reference, status, email, metadata")
        .eq("reference", reference)
        .maybeSingle();

      if (paymentRow && String(paymentRow.status || "").toLowerCase() === "success") {
        paymentSucceeded = true;
        verifiedEmail = String(paymentRow.email || verifiedEmail || "").trim().toLowerCase();
      }
    }

    if (!paymentSucceeded) {
      return NextResponse.json(
        {
          ok: false,
          error: "Payment is not confirmed as successful yet. Your Hospitality ID is only generated after payment succeeds.",
        },
        { status: 402 }
      );
    }

    const planCode =
      verifiedPlan === "GROWTH" || verifiedPlan === "ENTERPRISE"
        ? verifiedPlan
        : "STARTER";
    const expiresAt = new Date(Date.now() + 30 * 86_400_000).toISOString();
    const propertyName = verifiedProperty || "Hospitality Client";
    const contactEmail = verifiedEmail || "client@hospitality.local";

    let accessId = generateAccessId();
    let insertError: { code?: string; message: string } | null = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await db.from("portal_access_ids").insert({
        access_id: accessId,
        payment_reference: reference,
        contact_email: contactEmail,
        property_name: propertyName,
        plan_code: planCode,
        status: "ACTIVE",
        expires_at: expiresAt,
      });
      insertError = res.error;
      if (!insertError) break;
      if (insertError.code !== "23505") break;
      accessId = generateAccessId();
    }

    if (insertError) {
      console.error("ACCESS ID INSERT ERROR:", insertError);
      return NextResponse.json(
        { ok: false, error: `Failed to generate Hospitality ID: ${insertError.message}` },
        { status: 500 }
      );
    }

    await db.from("audit_logs").insert({
      actor_user_id: null,
      actor_role: "PAYMENT_SYSTEM",
      tenant_id: null,
      action: "HOSPITALITY_ACCESS_ID_GENERATED",
      metadata: {
        access_id: accessId,
        payment_reference: reference,
        contact_email: contactEmail,
        plan_code: planCode,
      },
    });

    return NextResponse.json({
      ok: true,
      alreadyIssued: false,
      access: {
        accessId,
        paymentReference: reference,
        contactEmail,
        propertyName,
        planCode,
        status: "ACTIVE",
        expiresAt,
      },
    });
  } catch (err) {
    console.error("POST /api/hospitality/access-id error:", err);
    return NextResponse.json(
      { ok: false, error: "Server error generating Hospitality ID." },
      { status: 500 }
    );
  }
}