import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { signEntitlementJwt } from "@/lib/hospitality/entitlements";

export async function GET(
  req: Request,
  context: { params: Promise<{ tenantId: string }> }
) {
  const { tenantId } = await context.params;
  const privateKey = process.env.HOSPITALITY_ENTITLEMENT_PRIVATE_KEY;
  if (!privateKey) {
    return NextResponse.json(
      { error: "Entitlement signing key not configured." },
      { status: 500 }
    );
  }

  // Optional: enforce an internal worker token or admin session here
  const workerSecret = process.env.PROVISIONING_WEBHOOK_SECRET;
  const authHeader = req.headers.get("authorization") || "";
  if (workerSecret && authHeader !== `Bearer ${workerSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: sub, error } = await supabaseAdmin
    .schema("hospitality")
    .from("tenant_subscriptions")
    .select(
      "tenant_id, custom_domain, plan_code, status, max_rooms, max_staff, unlimited_locations, current_period_end"
    )
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (error || !sub) {
    return NextResponse.json({ error: "Tenant not found." }, { status: 404 });
  }

  const token = signEntitlementJwt(
    {
      sub: sub.tenant_id,
      domain: sub.custom_domain || `${sub.tenant_id}.hospitality.local`,
      plan_code: sub.plan_code,
      status: sub.status,
      max_rooms: Number(sub.max_rooms) || 15,
      max_staff: Number(sub.max_staff) || 10,
      unlimited_locations: Boolean(sub.unlimited_locations),
      period_end: sub.current_period_end || new Date().toISOString(),
    },
    privateKey,
    900
  );

  return NextResponse.json({ token, expires_in: 900 });
}