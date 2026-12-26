import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

const ALLOWED_PLANS = new Set(["STARTER", "GROWTH", "ENTERPRISE"]);
const ALLOWED_STATUSES = new Set(["AVAILABLE", "REDEEMED", "EXPIRED", "REVOKED"]);

const PLAN_DEFAULTS: Record<
  string,
  { maxRooms: number; maxStaff: number; unlimitedLocations: boolean }
> = {
  STARTER: { maxRooms: 15, maxStaff: 10, unlimitedLocations: false },
  GROWTH: { maxRooms: 60, maxStaff: 35, unlimitedLocations: false },
  ENTERPRISE: { maxRooms: 500, maxStaff: 250, unlimitedLocations: true },
};

function generateLicenseCode(prefix = "HOSP"): string {
  const cleanPrefix = prefix
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6) || "HOSP";
  const partA = crypto.randomBytes(2).toString("hex").toUpperCase();
  const partB = crypto.randomBytes(2).toString("hex").toUpperCase();
  return `${cleanPrefix}-${partA}-${partB}`;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const statusFilter = (searchParams.get("status") || "").trim().toUpperCase();

  try {
    let query = supabaseAdmin
      .schema("hospitality")
      .from("subscription_licenses")
      .select(
        "id, license_code, plan_code, renewal_days, max_rooms, max_staff, unlimited_locations, status, expires_at, redeemed_by_tenant_id, redeemed_by_user_id, redeemed_at, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(100);

    if (ALLOWED_STATUSES.has(statusFilter)) {
      query = query.eq("status", statusFilter);
    }

    const { data, error } = await query;
    if (error) {
      console.error("GET /api/admin/hospitality-licenses error:", error);
      return NextResponse.json(
        { error: "Failed to load hospitality licenses." },
        { status: 500 }
      );
    }

    return NextResponse.json({ licenses: data ?? [] });
  } catch (err) {
    console.error("GET /api/admin/hospitality-licenses unexpected error:", err);
    return NextResponse.json(
      { error: "Failed to load hospitality licenses." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const rawPlan = String(body.planCode ?? body.plan ?? "ENTERPRISE")
    .trim()
    .toUpperCase();
  const planCode = ALLOWED_PLANS.has(rawPlan) ? rawPlan : "ENTERPRISE";
  const defaults = PLAN_DEFAULTS[planCode];

  const count = Math.min(50, Math.max(1, Number(body.count ?? 1) || 1));
  const renewalDays = Math.max(1, Number(body.renewalDays ?? 30) || 30);
  const maxRooms = Math.max(1, Number(body.maxRooms ?? defaults.maxRooms) || defaults.maxRooms);
  const maxStaff = Math.max(1, Number(body.maxStaff ?? defaults.maxStaff) || defaults.maxStaff);
  const unlimitedLocations =
    body.unlimitedLocations !== undefined
      ? Boolean(body.unlimitedLocations)
      : defaults.unlimitedLocations;

  const prefix = String(body.prefix ?? "HOSP");
  const expiresInDays = Number(body.expiresInDays ?? 90);
  const expiresAt =
    Number.isFinite(expiresInDays) && expiresInDays > 0
      ? new Date(Date.now() + expiresInDays * 86_400_000).toISOString()
      : null;

  const customCode = String(body.licenseCode ?? "")
    .trim()
    .toUpperCase();

  const rows =
    count === 1 && customCode
      ? [
          {
            license_code: customCode,
            plan_code: planCode,
            renewal_days: renewalDays,
            max_rooms: maxRooms,
            max_staff: maxStaff,
            unlimited_locations: unlimitedLocations,
            status: "AVAILABLE",
            expires_at: expiresAt,
          },
        ]
      : Array.from({ length: count }, () => ({
          license_code: generateLicenseCode(prefix),
          plan_code: planCode,
          renewal_days: renewalDays,
          max_rooms: maxRooms,
          max_staff: maxStaff,
          unlimited_locations: unlimitedLocations,
          status: "AVAILABLE",
          expires_at: expiresAt,
        }));

  try {
    const { data, error } = await supabaseAdmin
      .schema("hospitality")
      .from("subscription_licenses")
      .insert(rows)
      .select(
        "id, license_code, plan_code, renewal_days, max_rooms, max_staff, unlimited_locations, status, expires_at, created_at"
      );

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "A license with that code already exists." },
          { status: 409 }
        );
      }
      console.error("POST /api/admin/hospitality-licenses error:", error);
      return NextResponse.json(
        { error: "Failed to generate hospitality licenses." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        licenses: data ?? [],
        message: `Issued ${data?.length ?? rows.length} license code(s).`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/hospitality-licenses unexpected error:", err);
    return NextResponse.json(
      { error: "Failed to generate hospitality licenses." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const licenseCode = String(body.licenseCode ?? "").trim().toUpperCase();
  const nextStatus = String(body.status ?? "").trim().toUpperCase();

  if (!licenseCode || !ALLOWED_STATUSES.has(nextStatus)) {
    return NextResponse.json(
      { error: "Valid licenseCode and status are required." },
      { status: 400 }
    );
  }

  try {
    const { data, error } = await supabaseAdmin
      .schema("hospitality")
      .from("subscription_licenses")
      .update({ status: nextStatus })
      .eq("license_code", licenseCode)
      .select("id, license_code, status")
      .maybeSingle();

    if (error) {
      console.error("PATCH /api/admin/hospitality-licenses error:", error);
      return NextResponse.json(
        { error: "Failed to update license status." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json({ error: "License not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, license: data });
  } catch (err) {
    console.error("PATCH /api/admin/hospitality-licenses unexpected error:", err);
    return NextResponse.json(
      { error: "Failed to update license status." },
      { status: 500 }
    );
  }
}