export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_BASE = "https://api.paystack.co";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reference = String(searchParams.get("reference") || "").trim();

    if (!reference) {
      return NextResponse.json(
        { ok: false, paid: false, status: "missing_reference" },
        { status: 400 }
      );
    }

    const supabase = supabaseServer();

    const { data: payment } = await supabase
      .from("payments")
      .select("reference, status, amount, currency, metadata, created_at")
      .eq("reference", reference)
      .maybeSingle();

    if (payment && String(payment.status).toLowerCase() === "success") {
      return NextResponse.json({
        ok: true,
        paid: true,
        status: "success",
        reference: payment.reference,
        amount: payment.amount,
        currency: payment.currency || "NGN",
        plan: payment.metadata?.plan ?? null,
        paidAt: payment.created_at,
      });
    }

    if (!PAYSTACK_SECRET_KEY) {
      return NextResponse.json({
        ok: true,
        paid: false,
        status: payment?.status || "pending",
        reference,
      });
    }

    const txRes = await fetch(
      `${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const txJson = await txRes.json().catch(() => null);
    const tx = txJson?.data;
    const txStatus = String(tx?.status || "pending").toLowerCase();

    if (txRes.ok && txJson?.status && txStatus === "success") {
      const amount = Number(tx.amount || 0) / 100;
      const paidAt = tx.paid_at || new Date().toISOString();
      const metadata = tx.metadata || {};

      await supabase.from("payments").upsert(
        {
          reference,
          email: tx.customer?.email ?? metadata.email ?? null,
          amount,
          currency: tx.currency || "NGN",
          status: "success",
          gateway: "paystack",
          channel: tx.channel || null,
          metadata,
          created_at: paidAt,
        },
        { onConflict: "reference" }
      );

      return NextResponse.json({
        ok: true,
        paid: true,
        status: "success",
        reference,
        amount,
        currency: tx.currency || "NGN",
        plan: metadata?.plan ?? null,
        paidAt,
      });
    }

    return NextResponse.json({
      ok: true,
      paid: false,
      status: txStatus,
      reference,
    });
  } catch (err) {
    console.error("PAYMENT STATUS ERROR:", err);
    return NextResponse.json(
      { ok: false, paid: false, status: "error" },
      { status: 500 }
    );
  }
}