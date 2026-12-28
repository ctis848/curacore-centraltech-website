export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = String(searchParams.get("tenantId") || "").trim();

    if (!tenantId) {
      return NextResponse.json(
        { ok: false, error: "tenantId is required." },
        { status: 400 }
      );
    }

    const db = supabaseAdmin.schema("hospitality");
    const { data: session, error } = await db
      .from("demo_sessions")
      .select(
        "tenant_id, property_name, contact_email, plan_code, status, starts_at, expires_at, converted_at, payment_reference, seeded_summary"
      )
      .eq("tenant_id", tenantId)
      .maybeSingle();

    if (error || !session) {
      return NextResponse.json(
        { ok: false, error: "Demo session not found." },
        { status: 404 }
      );
    }

    const expired =
      session.status !== "CONVERTED" &&
      Date.parse(session.expires_at) <= Date.now();

    if (expired && session.status === "ACTIVE") {
      await db
        .from("demo_sessions")
        .update({ status: "EXPIRED" })
        .eq("tenant_id", tenantId);
    }

    const daysRemaining = Math.max(
      0,
      Math.ceil((Date.parse(session.expires_at) - Date.now()) / 86_400_000)
    );

    return NextResponse.json({
      ok: true,
      demo: {
        tenantId: session.tenant_id,
        propertyName: session.property_name,
        contactEmail: session.contact_email,
        planCode: session.plan_code,
        status: expired ? "EXPIRED" : session.status,
        startsAt: session.starts_at,
        expiresAt: session.expires_at,
        daysRemaining,
        convertedAt: session.converted_at,
        paymentReference: session.payment_reference,
        seededSummary: session.seeded_summary,
      },
    });
  } catch (err) {
    console.error("DEMO SESSION LOOKUP ERROR:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to load demo session." },
      { status: 500 }
    );
  }
}