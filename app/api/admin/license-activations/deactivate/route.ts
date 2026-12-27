import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

type TargetItem = {
  activationId?: string | null;
  licenseId?: string | null;
  licenseKey?: string | null;
};

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const targets: TargetItem[] = Array.isArray(body?.rows) ? body.rows : [];

  if (targets.length === 0) {
    return NextResponse.json(
      { ok: false, error: "At least one license row is required." },
      { status: 400 }
    );
  }

  const nowIso = new Date().toISOString();
  let queuedCount = 0;
  let revokedCount = 0;

  for (const item of targets) {
    const key = String(item.licenseKey || "").trim();
    let licenseId = item.licenseId ? String(item.licenseId).trim() : "";

    if (!licenseId && key) {
      const { data: lic } = await supabaseAdmin
        .from("licenses")
        .select("id")
        .eq("license_key", key)
        .maybeSingle();
      licenseId = lic?.id ?? "";
    }

    if (item.activationId) {
      const { error } = await supabaseAdmin
        .from("license_activations")
        .update({
          pending_deactivation: true,
          deactivation_requested_at: nowIso,
        })
        .eq("id", item.activationId);

      if (!error) queuedCount += 1;
    } else if (licenseId) {
      const { data: activeActs } = await supabaseAdmin
        .from("license_activations")
        .select("id")
        .eq("license_id", licenseId)
        .eq("state", "ACTIVE");

      if (activeActs && activeActs.length > 0) {
        await supabaseAdmin
          .from("license_activations")
          .update({
            pending_deactivation: true,
            deactivation_requested_at: nowIso,
          })
          .eq("license_id", licenseId)
          .eq("state", "ACTIVE");
        queuedCount += activeActs.length;
      } else {
        await supabaseAdmin
          .from("licenses")
          .update({ status: "REVOKED" })
          .eq("id", licenseId);
        revokedCount += 1;
      }
    } else if (key) {
      await supabaseAdmin
        .from("licenses")
        .update({ status: "REVOKED" })
        .eq("license_key", key);
      revokedCount += 1;
    }
  }

  return NextResponse.json({
    ok: true,
    queuedCount,
    revokedCount,
    message:
      queuedCount > 0
        ? `Queued deactivation for ${queuedCount} machine(s) — takes effect when online.`
        : `Deactivated ${revokedCount} license(s).`,
  });
}