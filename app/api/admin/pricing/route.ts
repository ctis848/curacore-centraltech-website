import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

export const DEFAULT_EXCHANGE_RATE_NGN_PER_USD = 1600;

export type LicenseTierPrice = {
  id: string;
  name: string;
  monthlyNgn: number;
  monthlyUsd: number;
  yearlyDiscountPercent: number;
  description: string;
  autoConvertFromUsd?: boolean;
};

type IncomingTierPayload = {
  id?: unknown;
  name?: unknown;
  monthlyNgn?: unknown;
  monthly_ngn?: unknown;
  monthlyUsd?: unknown;
  monthly_usd?: unknown;
  yearlyDiscountPercent?: unknown;
  yearly_discount_percent?: unknown;
  description?: unknown;
  autoConvertFromUsd?: unknown;
};

const DEFAULT_TIERS: LicenseTierPrice[] = [
  {
    id: "starter",
    name: "Starter",
    monthlyNgn: 25000,
    monthlyUsd: 5,
    yearlyDiscountPercent: 20,
    description: "Ideal for clinics and small teams per workstation.",
  },
  {
    id: "pro",
    name: "Pro",
    monthlyNgn: 45000,
    monthlyUsd: 10,
    yearlyDiscountPercent: 20,
    description: "Built for growing hospitals and multi-department workflows.",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthlyNgn: 75000,
    monthlyUsd: 15,
    yearlyDiscountPercent: 20,
    description:
      "Full-scale hospital network, custom integrations, and priority support.",
  },
];

function getSupabaseAdminServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, { auth: { persistSession: false } });
}

function mapDbTier(row: Record<string, unknown>, idx: number): LicenseTierPrice {
  return {
    id: String(row.id ?? `tier-${idx}`),
    name: String(row.name ?? `Tier ${idx + 1}`),
    monthlyUsd: Number(row.monthlyUsd ?? row.monthly_usd ?? 0),
    monthlyNgn: Number(row.monthlyNgn ?? row.monthly_ngn ?? 0),
    yearlyDiscountPercent: Number(
      row.yearlyDiscountPercent ?? row.yearly_discount_percent ?? 20
    ),
    description: String(row.description ?? ""),
  };
}

export async function GET() {
  const supabase = getSupabaseAdminServer();
  if (!supabase) {
    return NextResponse.json(
      { error: "Missing Supabase server configuration." },
      { status: 500 }
    );
  }

  const [tiersRes, settingsRes] = await Promise.all([
    supabase.from("license_pricing").select("*"),
    supabase
      .from("license_pricing_config")
      .select("exchange_rate_ngn_per_usd, auto_convert_from_usd, updated_at")
      .eq("id", "default")
      .maybeSingle(),
  ]);

  const exchangeRate =
    !settingsRes.error && Number(settingsRes.data?.exchange_rate_ngn_per_usd) > 0
      ? Number(settingsRes.data?.exchange_rate_ngn_per_usd)
      : DEFAULT_EXCHANGE_RATE_NGN_PER_USD;

  const autoConvertFromUsd =
    !settingsRes.error &&
    typeof settingsRes.data?.auto_convert_from_usd === "boolean"
      ? settingsRes.data.auto_convert_from_usd
      : true;

  const dbTiers =
    !tiersRes.error && Array.isArray(tiersRes.data) && tiersRes.data.length > 0
      ? tiersRes.data
          .map((row, idx) => mapDbTier(row as Record<string, unknown>, idx))
          .sort((a, b) => a.monthlyNgn - b.monthlyNgn)
      : DEFAULT_TIERS;

  return NextResponse.json({
    tiers: dbTiers,
    exchangeRate,
    autoConvertFromUsd,
    updatedAt: settingsRes.data?.updated_at ?? null,
    persistedToDb: !tiersRes.error && Array.isArray(tiersRes.data) && tiersRes.data.length > 0,
  });
}

export async function PUT(req: Request) {
  // TODO: Enforce CentralCore admin session + pricing.manage check.
  const supabase = getSupabaseAdminServer();
  if (!supabase) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is required to persist pricing." },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const incoming: IncomingTierPayload[] = Array.isArray(body?.tiers)
      ? body.tiers
      : [];

    if (incoming.length === 0) {
      return NextResponse.json(
        { error: "At least one pricing tier is required." },
        { status: 400 }
      );
    }

    const rate = Math.max(
      1,
      Number(body?.exchangeRate) || DEFAULT_EXCHANGE_RATE_NGN_PER_USD
    );
    const autoConvertFromUsd =
      typeof body?.autoConvertFromUsd === "boolean"
        ? body.autoConvertFromUsd
        : true;

    const sanitized: LicenseTierPrice[] = incoming.map((t, idx) => {
      const monthlyUsd = Math.max(
        0,
        Number(t.monthlyUsd ?? t.monthly_usd ?? 0) || 0
      );
      const rawNgn = Math.max(
        0,
        Number(t.monthlyNgn ?? t.monthly_ngn ?? 0) || 0
      );
      const shouldConvert =
        autoConvertFromUsd || Boolean(t.autoConvertFromUsd);
      const monthlyNgn = shouldConvert
        ? Math.round(monthlyUsd * rate)
        : rawNgn;

      return {
        id: String(t.id || `tier-${idx}`),
        name: String(t.name || `Tier ${idx + 1}`).trim(),
        monthlyUsd,
        monthlyNgn,
        yearlyDiscountPercent: Math.min(
          80,
          Math.max(
            0,
            Number(t.yearlyDiscountPercent ?? t.yearly_discount_percent ?? 20)
          )
        ),
        description: String(t.description || "").trim(),
      };
    });

    const { error: settingsErr } = await supabase
      .from("license_pricing_config")
      .upsert(
        {
          id: "default",
          exchange_rate_ngn_per_usd: rate,
          auto_convert_from_usd: autoConvertFromUsd,
          tiers: sanitized,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (settingsErr) {
      return NextResponse.json(
        { error: `Failed to save pricing settings: ${settingsErr.message}` },
        { status: 500 }
      );
    }

    const { error: tiersErr } = await supabase
      .from("license_pricing")
      .upsert(sanitized, { onConflict: "id" });

    if (tiersErr) {
      return NextResponse.json(
        { error: `Failed to save license tiers: ${tiersErr.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      persistedToDb: true,
      tiers: sanitized,
      exchangeRate: rate,
      autoConvertFromUsd,
      note: "Saved to Supabase; persists across deployments.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}