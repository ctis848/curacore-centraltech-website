export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { invalidateTenantContextCache } from "@/lib/tenant-context";

const DEMO_DAYS = 7;
const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://www.ctistech.com";
const DEMO_SUBDOMAIN_BASE =
  process.env.NEXT_PUBLIC_DEMO_DOMAIN_BASE || "ctistech.com";

const PLAN_CONFIG = {
  STARTER: { amountNgn: 185000, maxRooms: 15, maxStaff: 10, unlimited: false },
  GROWTH: { amountNgn: 420000, maxRooms: 60, maxStaff: 35, unlimited: false },
  ENTERPRISE: { amountNgn: 950000, maxRooms: 500, maxStaff: 250, unlimited: true },
} as const;

type DemoPlanCode = keyof typeof PLAN_CONFIG;

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 28);
}

function buildSeededHospitalityData(propertyName: string, previewHost: string) {
  return {
    rooms: [
      { code: "101", type: "Deluxe King", rateNgn: 65000, status: "OCCUPIED", guest: "Amaka Obi" },
      { code: "102", type: "Executive Twin", rateNgn: 80000, status: "AVAILABLE", guest: null },
      { code: "201", type: "Serviced Suite", rateNgn: 120000, status: "RESERVED", guest: "Tunde Lawal" },
      { code: "202", type: "Garden Studio", rateNgn: 55000, status: "HOUSEKEEPING", guest: null },
    ],
    folios: [
      { folioNo: "FOL-DEMO-01", guest: "Amaka Obi", balanceNgn: 130000, status: "OPEN" },
      { folioNo: "FOL-DEMO-02", guest: "Tunde Lawal", balanceNgn: 120000, status: "DEPOSIT_PAID" },
    ],
    property: propertyName,
    previewHost,
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    const propertyName = String(body?.propertyName || "").trim();
    const contactEmail = String(body?.contactEmail || "").trim().toLowerCase();
    const rawPlan = String(body?.planCode || "STARTER").trim().toUpperCase();
    const planCode: DemoPlanCode =
      rawPlan === "GROWTH" || rawPlan === "ENTERPRISE" ? rawPlan : "STARTER";

    if (!propertyName || propertyName.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Property or hotel name is required." },
        { status: 400 }
      );
    }

    if (!contactEmail || !contactEmail.includes("@")) {
      return NextResponse.json(
        { ok: false, error: "A valid contact email is required." },
        { status: 400 }
      );
    }

    const db = supabaseAdmin.schema("hospitality");
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const expiresAt = new Date(nowMs + DEMO_DAYS * 86_400_000).toISOString();

    const companySlug = slugify(propertyName) || "hotel";
    let suffix = crypto.randomBytes(3).toString("hex");
    let tenantId = `demo-${companySlug}-${suffix}`;
    let previewHost = `${companySlug}-demo-${suffix}.${DEMO_SUBDOMAIN_BASE}`;
    const planMeta = PLAN_CONFIG[planCode];
    const seededSummary = buildSeededHospitalityData(propertyName, previewHost);

    const buildSubscriptionPayload = (tid: string, status: string) => ({
      tenant_id: tid,
      property_name: `${propertyName} (1-Week Demo)`,
      custom_domain: null,
      contact_email: contactEmail,
      plan_code: planCode,
      status,
      is_demo: true,
      demo_expires_at: expiresAt,
      max_rooms: planMeta.maxRooms,
      max_staff: planMeta.maxStaff,
      unlimited_locations: planMeta.unlimited,
      branches: ["Demo Main Branch"],
      renewal_days: DEMO_DAYS,
      current_period_end: expiresAt,
    });

    let { error: subErr } = await db
      .from("tenant_subscriptions")
      .insert(buildSubscriptionPayload(tenantId, "DEMO"));

    // Retry once with a fresh suffix if a unique constraint (e.g., tenant_id) collides
    if (subErr && subErr.code === "23505") {
      suffix = crypto.randomBytes(4).toString("hex");
      tenantId = `demo-${companySlug}-${suffix}`;
      previewHost = `${companySlug}-demo-${suffix}.${DEMO_SUBDOMAIN_BASE}`;
      seededSummary.previewHost = previewHost;
      const retryUnique = await db
        .from("tenant_subscriptions")
        .insert(buildSubscriptionPayload(tenantId, "DEMO"));
      subErr = retryUnique.error;
    }

    // Fallback if a DB CHECK constraint rejects status = 'DEMO'
    if (subErr && subErr.code === "23514") {
      const retryStatus = await db
        .from("tenant_subscriptions")
        .insert(buildSubscriptionPayload(tenantId, "ACTIVE"));
      subErr = retryStatus.error;
    }

    if (subErr) {
      console.error("DEMO SUBSCRIPTION INSERT ERROR:", subErr);
      return NextResponse.json(
        {
          ok: false,
          error: `Failed to provision demo tenant: ${subErr.message}`,
          code: subErr.code,
          details: subErr.details,
        },
        { status: 500 }
      );
    }

    const { error: demoErr } = await db.from("demo_sessions").insert({
      tenant_id: tenantId,
      property_name: propertyName,
      contact_email: contactEmail,
      plan_code: planCode,
      status: "ACTIVE",
      starts_at: nowIso,
      expires_at: expiresAt,
      seeded_summary: seededSummary,
    });

    if (demoErr) {
      console.error("DEMO SESSION INSERT ERROR:", demoErr);
      return NextResponse.json(
        {
          ok: false,
          error: `Failed to create demo session: ${demoErr.message}`,
          code: demoErr.code,
          details: demoErr.details,
        },
        { status: 500 }
      );
    }

    await db.from("audit_logs").insert({
      actor_user_id: null,
      actor_role: "DEMO_GUEST",
      tenant_id: tenantId,
      action: "HOSPITALITY_DEMO_LAUNCHED",
      metadata: {
        contact_email: contactEmail,
        plan_code: planCode,
        preview_host: previewHost,
        expires_at: expiresAt,
      },
    });

    invalidateTenantContextCache(tenantId);

    const upgradeReference = `DEMO-UPG-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    let upgradeUrl = `${APP_URL}/demo/hospitality?tenantId=${encodeURIComponent(
      tenantId
    )}&plan=${planCode}#upgrade-domain`;

    if (PAYSTACK_SECRET_KEY) {
      const initRes = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: contactEmail,
          amount: planMeta.amountNgn * 100,
          currency: "NGN",
          reference: upgradeReference,
          callback_url: `${APP_URL}/demo/hospitality?tenantId=${encodeURIComponent(
            tenantId
          )}&reference=${encodeURIComponent(upgradeReference)}`,
          metadata: {
            type: "DEMO_TO_PAID_UPGRADE",
            tenantId,
            propertyName,
            previewHost,
            plan: planCode,
            quantity: 1,
            email: contactEmail,
          },
        }),
      });

      const initJson = await initRes.json().catch(() => null);
      if (initRes.ok && initJson?.status && initJson?.data?.authorization_url) {
        upgradeUrl = initJson.data.authorization_url;
      }
    }

    const workspaceUrl = `${APP_URL}/auth/client/login?vertical=hospitality&mode=demo&tenant=${encodeURIComponent(
      tenantId
    )}&brand=${encodeURIComponent(propertyName)}&email=${encodeURIComponent(
      contactEmail
    )}&plan=${planCode}`;

    return NextResponse.json({
      ok: true,
      demo: {
        tenantId,
        previewHost,
        propertyName,
        contactEmail,
        planCode,
        status: "ACTIVE",
        startsAt: nowIso,
        expiresAt,
        daysRemaining: DEMO_DAYS,
        seededSummary,
        upgradeReference,
        upgradeUrl,
        workspaceUrl,
      },
    });
  } catch (err) {
    console.error("DEMO LAUNCH ERROR:", err);
    return NextResponse.json(
      { ok: false, error: "Server error launching hospitality demo." },
      { status: 500 }
    );
  }
}