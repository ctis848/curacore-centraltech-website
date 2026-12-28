export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { invalidateTenantContextCache } from "@/lib/tenant-context";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

function normalizeDomain(raw: string): string | null {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "");
  if (!cleaned) return null;
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/.test(cleaned)) return null;
  return cleaned;
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const tenantId = String(body?.tenantId || "").trim();
    const reference = String(body?.reference || "").trim();
    const customDomain = normalizeDomain(String(body?.customDomain || ""));

    if (!tenantId || !reference) {
      return NextResponse.json(
        { ok: false, error: "tenantId and payment reference are required." },
        { status: 400 }
      );
    }

    if (!customDomain) {
      return NextResponse.json(
        { ok: false, error: "Enter a valid custom domain (e.g. pms.grandlagoon.com)." },
        { status: 400 }
      );
    }

    // 1. Verify payment in public.payments or Paystack
    const { data: localPayment } = await supabaseAdmin
      .from("payments")
      .select("id, reference, status, amount, email, metadata")
      .eq("reference", reference)
      .maybeSingle();

    let paid = String(localPayment?.status || "").toLowerCase() === "success";

    if (!paid && PAYSTACK_SECRET_KEY) {
      const txRes = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: { Authorization: `Bearer ${PAYSTACK_SECRET_KEY}` },
          cache: "no-store",
        }
      );
      const txJson = await txRes.json().catch(() => null);
      const tx = txJson?.data;
      if (txRes.ok && txJson?.status && String(tx?.status).toLowerCase() === "success") {
        paid = true;
        await supabaseAdmin.from("payments").upsert(
          {
            reference,
            email: tx.customer?.email ?? null,
            amount: Number(tx.amount || 0) / 100,
            currency: tx.currency || "NGN",
            status: "success",
            gateway: "paystack",
            metadata: tx.metadata || { tenantId },
            created_at: tx.paid_at || new Date().toISOString(),
          },
          { onConflict: "reference" }
        );
      }
    }

    if (!paid) {
      return NextResponse.json(
        { ok: false, error: "Payment not confirmed yet. Complete payment first." },
        { status: 402 }
      );
    }

    const db = supabaseAdmin.schema("hospitality");
    const nowIso = new Date().toISOString();
    const nextPeriodEnd = new Date(Date.now() + 30 * 86_400_000).toISOString();

    await db
      .from("tenant_subscriptions")
      .update({
        status: "ACTIVE",
        is_demo: false,
        converted_from_demo_at: nowIso,
        custom_domain: customDomain,
        current_period_end: nextPeriodEnd,
      })
      .eq("tenant_id", tenantId);

    await db
      .from("demo_sessions")
      .update({
        status: "CONVERTED",
        converted_at: nowIso,
        payment_reference: reference,
      })
      .eq("tenant_id", tenantId);

    invalidateTenantContextCache(tenantId);

    return NextResponse.json({
      ok: true,
      tenantId,
      customDomain,
      status: "ACTIVE",
      currentPeriodEnd: nextPeriodEnd,
      message: `Demo upgraded! Domain ${customDomain} is queued for provisioning.`,
    });
  } catch (err) {
    console.error("DEMO CONVERT ERROR:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to convert demo to paid subscription." },
      { status: 500 }
    );
  }
}