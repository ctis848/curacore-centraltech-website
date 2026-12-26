import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { invalidateTenantContextCache } from "@/lib/tenant-context";

const ALLOWED_PLANS = new Set(["STARTER", "GROWTH", "ENTERPRISE"]);
const ALLOWED_STATUSES = new Set([
  "TRIAL",
  "ACTIVE",
  "SUSPENDED",
  "EXPIRED",
  "CANCELLED",
]);
const ALLOWED_CURRENCIES = new Set(["NGN", "USD", "EUR", "GBP"]);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  try {
    const { data, error } = await supabaseAdmin
      .schema("hospitality")
      .from("tenant_subscriptions")
      .select(
        "tenant_id, property_name, custom_domain, contact_email, plan_code, status, primary_currency, max_rooms, max_staff, unlimited_locations, branches, renewal_days, current_period_end, created_at, updated_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("GET /api/admin/hospitality-tenants supabase error:", error);
      return NextResponse.json(
        { error: "Failed to load hospitality subscriptions." },
        { status: 500 }
      );
    }

    const list = data ?? [];
    const filtered = q
      ? list.filter((row) =>
          [
            row.tenant_id,
            row.property_name,
            row.custom_domain,
            row.contact_email,
            row.plan_code,
            row.status,
          ]
            .map((v) => String(v ?? "").toLowerCase())
            .some((v) => v.includes(q))
        )
      : list;

    return NextResponse.json({ subscriptions: filtered });
  } catch (err) {
    console.error("GET /api/admin/hospitality-tenants error:", err);
    return NextResponse.json(
      { error: "Failed to load hospitality subscriptions." },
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

  const propertyName = String(body.propertyName ?? body.companyName ?? "").trim();
  const tenantId = String(body.tenantId ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-");
  const contactEmail = String(body.contactEmail ?? "").trim().toLowerCase();

  if (!propertyName || !tenantId || !contactEmail) {
    return NextResponse.json(
      { error: "propertyName, tenantId, and contactEmail are required." },
      { status: 400 }
    );
  }

  const rawPlan = String(body.planCode ?? body.plan ?? "ENTERPRISE")
    .trim()
    .toUpperCase();
  const rawStatus = String(body.status ?? "ACTIVE").trim().toUpperCase();
  const rawCurrency = String(body.primaryCurrency ?? "NGN").trim().toUpperCase();

  const planCode = ALLOWED_PLANS.has(rawPlan) ? rawPlan : "ENTERPRISE";
  const status = ALLOWED_STATUSES.has(rawStatus) ? rawStatus : "ACTIVE";
  const primaryCurrency = ALLOWED_CURRENCIES.has(rawCurrency)
    ? rawCurrency
    : "NGN";

  const renewalDays = Math.max(1, Number(body.renewalDays ?? body.billingDays ?? 30) || 30);
  const maxRooms = Math.max(0, Number(body.maxRooms ?? 500) || 500);
  const maxStaff = Math.max(0, Number(body.maxStaff ?? 250) || 250);
  const unlimitedLocations = body.unlimitedLocations !== false;
  const customDomain = String(body.customDomain ?? "").trim() || null;

  const branches = Array.isArray(body.branches)
    ? body.branches.map((b) => String(b).trim()).filter(Boolean)
    : ["Main Branch"];

  const currentPeriodEnd = new Date(
    Date.now() + renewalDays * 86_400_000
  ).toISOString();

  try {
    const { error } = await supabaseAdmin
      .schema("hospitality")
      .from("tenant_subscriptions")
      .insert({
        tenant_id: tenantId,
        property_name: propertyName,
        custom_domain: customDomain,
        contact_email: contactEmail,
        plan_code: planCode,
        status,
        primary_currency: primaryCurrency,
        max_rooms: maxRooms,
        max_staff: maxStaff,
        unlimited_locations: unlimitedLocations,
        branches: branches.length ? branches : ["Main Branch"],
        renewal_days: renewalDays,
        current_period_end: currentPeriodEnd,
      });

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "A subscription with that tenant ID or domain already exists." },
          { status: 409 }
        );
      }
      console.error("POST /api/admin/hospitality-tenants supabase error:", error);
      return NextResponse.json(
        { error: "Failed to register hospitality subscription." },
        { status: 500 }
      );
    }

    invalidateTenantContextCache(tenantId);

    return NextResponse.json(
      {
        success: true,
        tenantId,
        message: "Hospitality subscription registered.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/hospitality-tenants error:", err);
    return NextResponse.json(
      { error: "Failed to register hospitality subscription." },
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

  const tenantId = String(body.tenantId ?? "").trim().toLowerCase();
  if (!tenantId) {
    return NextResponse.json({ error: "tenantId is required." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};

  if (body.status !== undefined) {
    const nextStatus = String(body.status).trim().toUpperCase();
    if (!ALLOWED_STATUSES.has(nextStatus)) {
      return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
    }
    updates.status = nextStatus;
  }

  if (body.billingCycleEnd !== undefined || body.currentPeriodEnd !== undefined) {
    const rawDate = String(body.billingCycleEnd ?? body.currentPeriodEnd ?? "").trim();
    const parsed = Date.parse(rawDate);
    if (!rawDate || Number.isNaN(parsed)) {
      return NextResponse.json(
        { error: "Invalid billingCycleEnd timestamp." },
        { status: 400 }
      );
    }
    updates.current_period_end = new Date(parsed).toISOString();
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid fields provided for update." },
      { status: 400 }
    );
  }

  try {
    const { data, error } = await supabaseAdmin
      .schema("hospitality")
      .from("tenant_subscriptions")
      .update(updates)
      .eq("tenant_id", tenantId)
      .select("tenant_id, status, current_period_end")
      .maybeSingle();

    if (error) {
      console.error("PATCH /api/admin/hospitality-tenants supabase error:", error);
      return NextResponse.json(
        { error: "Failed to update hospitality subscription." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "Subscription not found." },
        { status: 404 }
      );
    }

    invalidateTenantContextCache(tenantId);

    return NextResponse.json({
      success: true,
      subscription: data,
    });
  } catch (err) {
    console.error("PATCH /api/admin/hospitality-tenants error:", err);
    return NextResponse.json(
      { error: "Failed to update hospitality subscription." },
      { status: 500 }
    );
  }
}