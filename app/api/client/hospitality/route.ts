import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : "";

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !authData.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = authData.user;
  const db = supabaseAdmin.schema("hospitality");

  try {
    const { data: membership, error: memError } = await db
      .from("tenant_memberships")
      .select("tenant_id, member_role")
      .eq("user_id", user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (memError) {
      console.error("GET /api/client/hospitality membership error:", memError);
      return NextResponse.json(
        { error: "Failed to load membership." },
        { status: 500 }
      );
    }

    const metaTenantId =
      typeof user.app_metadata?.tenant_id === "string"
        ? user.app_metadata.tenant_id
        : null;
    const tenantId = membership?.tenant_id || metaTenantId;

    if (!tenantId) {
      return NextResponse.json({
        membershipRole: null,
        subscription: null,
      });
    }

    const { data: subscription, error: subError } = await db
      .from("tenant_subscriptions")
      .select(
        "tenant_id, property_name, custom_domain, contact_email, plan_code, status, primary_currency, max_rooms, max_staff, unlimited_locations, branches, renewal_days, current_period_end"
      )
      .eq("tenant_id", tenantId)
      .maybeSingle();

    if (subError) {
      console.error("GET /api/client/hospitality subscription error:", subError);
      return NextResponse.json(
        { error: "Failed to load subscription." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      membershipRole: membership?.member_role ?? null,
      subscription: subscription ?? null,
    });
  } catch (err) {
    console.error("GET /api/client/hospitality error:", err);
    return NextResponse.json(
      { error: "Failed to load hospitality portal." },
      { status: 500 }
    );
  }
}