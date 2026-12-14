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

let memoryTiers: LicenseTierPrice[] = DEFAULT_TIERS;
let memoryExchangeRate = DEFAULT_EXCHANGE_RATE_NGN_PER_USD;

function getSupabaseServer() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function GET() {
  try {
    const supabase = getSupabaseServer();
    if (supabase) {
      const { data, error } = await supabase
        .from("license_pricing")
        .select("*")
        .order("monthlyNgn", { ascending: true });

      if (!error && Array.isArray(data) && data.length > 0) {
        return NextResponse.json({
          tiers: data,
          exchangeRate: memoryExchangeRate,
        });
      }
    }
  } catch {
    // Fall back to in-memory/default tiers if table is not yet created
  }

  return NextResponse.json({
    tiers: memoryTiers,
    exchangeRate: memoryExchangeRate,
  });
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const incoming = Array.isArray(body?.tiers) ? body.tiers : [];
    const rate = Math.max(
      1,
      Number(body?.exchangeRate) || memoryExchangeRate || DEFAULT_EXCHANGE_RATE_NGN_PER_USD
    );
    const autoConvertFromUsd = Boolean(body?.autoConvertFromUsd);

    if (incoming.length === 0) {
      return NextResponse.json(
        { error: "At least one pricing tier is required." },
        { status: 400 }
      );
    }

    const sanitized: LicenseTierPrice[] = incoming.map((t: any, idx: number) => {
      const monthlyUsd = Math.max(0, Number(t.monthlyUsd) || 0);
      const rawNgn = Math.max(0, Number(t.monthlyNgn) || 0);
      const monthlyNgn =
        autoConvertFromUsd || t.autoConvertFromUsd
          ? Math.round(monthlyUsd * rate)
          : rawNgn;

      return {
        id: String(t.id || `tier-${idx}`),
        name: String(t.name || `Tier ${idx + 1}`).trim(),
        monthlyUsd,
        monthlyNgn,
        yearlyDiscountPercent: Math.min(
          80,
          Math.max(0, Number(t.yearlyDiscountPercent) ?? 20)
        ),
        description: String(t.description || "").trim(),
      };
    });

    memoryTiers = sanitized;
    memoryExchangeRate = rate;

    const supabase = getSupabaseServer();
    if (supabase) {
      const { error } = await supabase
        .from("license_pricing")
        .upsert(sanitized, { onConflict: "id" });

      if (error) {
        return NextResponse.json({
          tiers: sanitized,
          exchangeRate: rate,
          persistedToDb: false,
          note: "Saved in session; create a `license_pricing` table in Supabase for permanent DB persistence.",
        });
      }
    }

    return NextResponse.json({
      tiers: sanitized,
      exchangeRate: rate,
      persistedToDb: true,
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}