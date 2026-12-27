import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET;

export async function POST(req: Request) {
  let logId: string | null = null;

  try {
    if (!PAYSTACK_SECRET) {
      return NextResponse.json(
        { success: false, message: "PAYSTACK_SECRET is not configured" },
        { status: 500 }
      );
    }

    const body = await req.text();
    const signature = req.headers.get("x-paystack-signature") || "";

    const expectedHash = crypto
      .createHmac("sha512", PAYSTACK_SECRET)
      .update(body)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expectedHash, "utf8");
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ success: false, message: "Invalid signature" }, { status: 401 });
    }

    const event = JSON.parse(body);
    const eventType = String(event?.event || "unknown");
    const reference: string | null = event?.data?.reference || null;

    const { data: log, error: logErr } = await supabaseAdmin
      .from("webhook_logs")
      .insert({
        event_type: eventType,
        reference,
        raw_payload: event,
        status: "RECEIVED",
      })
      .select("id")
      .single();

    if (!logErr && log) {
      logId = log.id;
    }

    if (eventType === "charge.success") {
      const data = event.data ?? {};
      const amountMinor = Number(data.amount || 0);
      const amount = amountMinor / 100;
      const email = String(data.customer?.email || "");
      const currency = String(data.currency || "NGN").toUpperCase();
      const gateway = "paystack";
      const channel = data.channel ?? null;
      const meta = (data.metadata ?? {}) as Record<string, unknown>;
      const paidAt = String(data.paid_at || new Date().toISOString());

      // Idempotency guard: skip duplicate invoice/payment creation on retries
      const { data: existingPayment } = reference
        ? await supabaseAdmin
            .from("payments")
            .select("id")
            .eq("reference", reference)
            .maybeSingle()
        : { data: null };

      let paymentId = existingPayment?.id ?? null;

      if (!paymentId) {
        const { data: invoice, error: invErr } = await supabaseAdmin
          .from("invoices")
          .insert({
            company_id: typeof meta.company_id === "string" ? meta.company_id : null,
            amount,
            status: "PAID",
            plan_name:
              typeof meta.plan_name === "string" ? meta.plan_name : "EMR Subscription",
          })
          .select("id")
          .single();

        if (invErr || !invoice) {
          if (logId) {
            await supabaseAdmin
              .from("webhook_logs")
              .update({ status: "FAILED", error: "Invoice creation failed" })
              .eq("id", logId);
          }
          return NextResponse.json({ success: false }, { status: 500 });
        }

        const { data: payment, error: payErr } = await supabaseAdmin
          .from("payments")
          .insert({
            invoice_id: invoice.id,
            amount,
            reference,
            email,
            currency,
            status: "success",
            gateway,
            channel,
          })
          .select("id")
          .single();

        if (payErr || !payment) {
          if (logId) {
            await supabaseAdmin
              .from("webhook_logs")
              .update({ status: "FAILED", error: "Payment creation failed" })
              .eq("id", logId);
          }
          return NextResponse.json({ success: false }, { status: 500 });
        }

        paymentId = payment.id;

        if (process.env.NEXT_PUBLIC_BASE_URL) {
          await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/admin/payments/send-receipt`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ paymentId }),
          }).catch((err) => console.error("Receipt trigger failed:", err));
        }
      }

      if (reference) {
        await supabaseAdmin
          .from("financial_income_ledger")
          .upsert(
            {
              product_line: "EMR",
              revenue_type:
                meta.revenue_type === "REGISTRATION" || meta.revenue_type === "RENEWAL"
                  ? meta.revenue_type
                  : "LICENSE",
              tenant_id: typeof meta.company_id === "string" ? meta.company_id : null,
              customer_name:
                typeof data.customer?.name === "string" ? data.customer.name : null,
              customer_email: email || null,
              plan_code: typeof meta.plan_name === "string" ? meta.plan_name : "EMR Subscription",
              license_code:
                typeof meta.license_code === "string" ? meta.license_code : null,
              provider: gateway,
              reference,
              amount_minor: amountMinor,
              currency,
              status: "paid",
              paid_at: paidAt,
              metadata: { paymentId, channel, eventType },
            },
            { onConflict: "reference", ignoreDuplicates: true }
          );
      }

      if (logId) {
        await supabaseAdmin
          .from("webhook_logs")
          .update({ status: "PROCESSED", processed_at: new Date().toISOString() })
          .eq("id", logId);
      }

      return NextResponse.json({ success: true });
    }

    if (logId) {
      await supabaseAdmin
        .from("webhook_logs")
        .update({ status: "IGNORED", processed_at: new Date().toISOString() })
        .eq("id", logId);
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Webhook error:", err);

    if (logId) {
      await supabaseAdmin
        .from("webhook_logs")
        .update({ status: "FAILED", error: String(err) })
        .eq("id", logId);
    }

    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}