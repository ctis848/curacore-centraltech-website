export const runtime = "nodejs";
export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

async function readDemoLaunchCounts() {
  const db = supabaseAdmin.schema("hospitality");

  const [sessionsRes, downloadsRes] = await Promise.all([
    db.from("demo_sessions").select("id", { count: "exact", head: true }),
    db
      .from("audit_logs")
      .select("id", { count: "exact", head: true })
      .eq("action", "HOSPITALITY_DEMO_DOWNLOADED"),
  ]);

  const demoLaunches = sessionsRes.error ? 0 : sessionsRes.count ?? 0;
  const downloadEvents = downloadsRes.error ? 0 : downloadsRes.count ?? 0;

  return {
    sessions: demoLaunches,
    downloads: downloadEvents,
    total: demoLaunches,
  };
}

export async function GET() {
  try {
    const counts = await readDemoLaunchCounts();
    return NextResponse.json({ ok: true, ...counts });
  } catch (err) {
    console.error("GET /api/demo/hospitality/downloads error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to load demo launch count." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const planCode = String(body?.planCode || "STARTER").trim().toUpperCase();
    const asset =
      String(body?.asset || "CentralCore_Hospitality_Standalone_Deployment_Guide.docx").trim();
    const contactEmail = String(body?.contactEmail || "").trim().toLowerCase() || null;

    const db = supabaseAdmin.schema("hospitality");
    await db.from("audit_logs").insert({
      actor_user_id: null,
      actor_role: "DEMO_GUEST",
      tenant_id: null,
      action: "HOSPITALITY_DEMO_DOWNLOADED",
      metadata: {
        plan_code: planCode,
        asset,
        contact_email: contactEmail,
      },
    });

    const counts = await readDemoLaunchCounts();
    return NextResponse.json({ ok: true, ...counts });
  } catch (err) {
    console.error("POST /api/demo/hospitality/downloads error:", err);
    return NextResponse.json(
      { ok: false, error: "Failed to record demo download." },
      { status: 500 }
    );
  }
}