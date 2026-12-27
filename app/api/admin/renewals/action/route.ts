import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

type RenewalAction = "clear" | "paid";

function addYearsIso(baseDate: string | null, years: number): string {
  const now = new Date();
  const current = baseDate ? new Date(baseDate) : now;
  const anchor = current > now ? current : now;
  anchor.setFullYear(anchor.getFullYear() + years);
  return anchor.toISOString();
}

export async function POST(req: Request) {
  // TODO: Enforce CentralCore admin session + licenses.manage / finance.emr.view check.

  const body = await req.json().catch(() => null);
  const companyId = String(body?.companyId || "").trim();
  const action = String(body?.action || "").trim() as RenewalAction;
  const years = Number(body?.years || 1);
  const provider =
    typeof body?.provider === "string" && body.provider.trim()
      ? body.provider.trim().toLowerCase()
      : "manual";
  const requestedCurrency =
    typeof body?.currency === "string" && body.currency.trim()
      ? body.currency.trim().toUpperCase()
      : "NGN";

  if (!companyId || (action !== "clear" && action !== "paid")) {
    return NextResponse.json(
      { success: false, message: "Invalid renewal action request." },
      { status: 400 }
    );
  }

  const { data: company, error: fetchErr } = await supabaseAdmin
    .from("companies")
    .select("id, name, email, annual_price, renewal_date, license_count")
    .eq("id", companyId)
    .maybeSingle();

  if (fetchErr || !company) {
    return NextResponse.json(
      { success: false, message: fetchErr?.message || "Company not found." },
      { status: 404 }
    );
  }

  const safeYears = Number.isFinite(years) && years > 0 ? years : 1;
  const nextRenewalDate = addYearsIso(company.renewal_date, safeYears);

  const { error: updErr } = await supabaseAdmin
    .from("companies")
    .update({ renewal_date: nextRenewalDate })
    .eq("id", companyId);

  if (updErr) {
    return NextResponse.json(
      { success: false, message: updErr.message },
      { status: 500 }
    );
  }

  let ledgerReference: string | null = null;
  let licensesUpdated = 0;

  if (action === "paid") {
    const amountMajor = Number(company.annual_price || 0);
    const amountMinor = Math.round(amountMajor * 100);
    ledgerReference = `ren_${company.id}_${Date.now()}_${crypto
      .randomBytes(3)
      .toString("hex")}`;

    if (amountMinor > 0) {
      const { error: ledgerErr } = await supabaseAdmin
        .from("financial_income_ledger")
        .upsert(
          {
            product_line: "EMR",
            revenue_type: "RENEWAL",
            tenant_id: company.id,
            customer_name: company.name,
            customer_email: company.email ?? null,
            plan_code: "ANNUAL_RENEWAL",
            provider,
            reference: ledgerReference,
            amount_minor: amountMinor,
            currency: requestedCurrency,
            status: "paid",
            paid_at: new Date().toISOString(),
            metadata: {
              source: "admin_renewals_paid_button",
              licenseCount: company.license_count ?? 0,
              previousRenewalDate: company.renewal_date,
              newRenewalDate: nextRenewalDate,
              years: safeYears,
            },
          },
          { onConflict: "reference", ignoreDuplicates: true }
        );

      if (ledgerErr) {
        return NextResponse.json(
          {
            success: false,
            message: `Renewal updated, but ledger recording failed: ${ledgerErr.message}`,
          },
          { status: 500 }
        );
      }
    }

    const { data: updatedLicenses, error: licUpdErr } = await supabaseAdmin
      .from("licenses")
      .update({
        expires_at: nextRenewalDate,
        status: "ACTIVE",
        updated_at: new Date().toISOString(),
      })
      .eq("company_id", company.id)
      .eq("billing_model", "ANNUAL")
      .select("id");

    if (licUpdErr) {
      return NextResponse.json(
        {
          success: false,
          message: `Renewal and ledger saved, but license reactivation failed: ${licUpdErr.message}`,
        },
        { status: 500 }
      );
    }

    licensesUpdated = updatedLicenses?.length ?? 0;
  }

  return NextResponse.json({
    success: true,
    action,
    companyId,
    renewalDate: nextRenewalDate,
    ledgerReference,
    licensesUpdated,
    message:
      action === "paid"
        ? `${company.name} marked as Paid, recorded in EMR Financial Income, and ${licensesUpdated} annual license(s) reactivated.`
        : `${company.name} cleared from expired list and moved back to normal.`,
  });
}