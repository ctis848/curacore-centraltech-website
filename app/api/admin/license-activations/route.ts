import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const stateFilter = String(searchParams.get("state") || "ALL_ACTIVE")
    .trim()
    .toUpperCase();
  const q = String(searchParams.get("q") || "").trim().toLowerCase();

  const { data: licenses, error: licErr } = await supabaseAdmin
    .from("licenses")
    .select(
      "id, license_key, client_id, plan, quantity, billing_model, status, expires_at, created_at"
    );

  if (licErr) {
    return NextResponse.json(
      { ok: false, error: licErr.message },
      { status: 500 }
    );
  }

  const { data: approvedRequests } = await supabaseAdmin
    .from("LicenseRequest")
    .select('id, "licenseKey", status, "sentAt", notes')
    .eq("status", "APPROVED");

  const clientIds = Array.from(
    new Set(
      (licenses ?? [])
        .map((lic) => lic.client_id)
        .filter((id): id is string => Boolean(id))
    )
  );

  const companyMap = new Map<string, string>();
  if (clientIds.length > 0) {
    const { data: companies } = await supabaseAdmin
      .from("companies")
      .select("id, name")
      .in("id", clientIds);

    for (const co of companies ?? []) {
      companyMap.set(String(co.id), co.name);
    }
  }

  const { data: activations, error: actErr } = await supabaseAdmin
    .from("license_activations")
    .select(
      "id, license_id, machine_fingerprint, machine_label, app_version, state, pending_deactivation, deactivation_requested_at, activated_at, last_seen_at, released_at"
    )
    .order("last_seen_at", { ascending: false });

  if (actErr) {
    return NextResponse.json(
      { ok: false, error: actErr.message },
      { status: 500 }
    );
  }

  const licenseById = new Map((licenses ?? []).map((l) => [l.id, l]));
  const licenseByKey = new Map(
    (licenses ?? [])
      .filter((l) => l.license_key)
      .map((l) => [String(l.license_key).trim(), l])
  );

  const activationRows = (activations ?? []).map((row) => {
    const lic = licenseById.get(row.license_id);
    const companyName =
      (lic?.client_id ? companyMap.get(String(lic.client_id)) : null) ??
      "Unknown Company";

    const displayState = row.pending_deactivation
      ? "PENDING_DEACTIVATION"
      : row.state;

    return {
      id: row.id,
      activationId: row.id,
      licenseId: row.license_id,
      licenseKey: lic?.license_key ?? "",
      companyName,
      productName: lic?.plan || "CentralCore EMR",
      billingModel: lic?.billing_model ?? "ANNUAL",
      licenseStatus: lic?.status ?? "ACTIVE",
      expiresAt: lic?.expires_at ?? null,
      seatLimit: lic?.quantity ?? 1,
      machineFingerprint: row.machine_fingerprint,
      machineLabel: row.machine_label,
      appVersion: row.app_version,
      isOnlineReported: true,
      pendingDeactivation: Boolean(row.pending_deactivation),
      deactivationRequestedAt: row.deactivation_requested_at ?? null,
      state: displayState as
        | "ACTIVE"
        | "PENDING_DEACTIVATION"
        | "CRASH_REPLACED"
        | "RELEASED"
        | "AWAITING_SYNC",
      activatedAt: row.activated_at,
      lastSeenAt: row.last_seen_at,
      releasedAt: row.released_at,
    };
  });

  const seenKeys = new Set(
    activationRows.map((r) => r.licenseKey.trim()).filter(Boolean)
  );

  const unactivatedRows: typeof activationRows = [];

  for (const lic of licenses ?? []) {
    const key = String(lic.license_key || "").trim();
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);

    const isDeactivated =
      lic.status === "REVOKED" || lic.status === "DEACTIVATED";

    unactivatedRows.push({
      id: `lic-${lic.id}`,
      activationId: null,
      licenseId: lic.id,
      licenseKey: key,
      companyName:
        (lic.client_id ? companyMap.get(String(lic.client_id)) : null) ??
        "Unknown Company",
      productName: lic.plan || "CentralCore EMR",
      billingModel: lic.billing_model ?? "ANNUAL",
      licenseStatus: lic.status ?? "ACTIVE",
      expiresAt: lic.expires_at ?? null,
      seatLimit: lic.quantity ?? 1,
      machineFingerprint: "",
      machineLabel: null,
      appVersion: null,
      isOnlineReported: false,
      pendingDeactivation: false,
      deactivationRequestedAt: null,
      state: isDeactivated ? "RELEASED" : "AWAITING_SYNC",
      activatedAt: lic.created_at ?? "",
      lastSeenAt: "",
      releasedAt: null,
    });
  }

  for (const reqRow of approvedRequests ?? []) {
    const key = String(reqRow.licenseKey || "").trim();
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);
    const matchedLic = licenseByKey.get(key);

    unactivatedRows.push({
      id: `req-${reqRow.id}`,
      activationId: null,
      licenseId: matchedLic?.id ?? null,
      licenseKey: key,
      companyName: "Approved Portal License",
      productName: matchedLic?.plan || "Enterprise",
      billingModel: matchedLic?.billing_model ?? "ANNUAL",
      licenseStatus: matchedLic?.status ?? "ACTIVE",
      expiresAt: matchedLic?.expires_at ?? null,
      seatLimit: matchedLic?.quantity ?? 1,
      machineFingerprint: "",
      machineLabel: null,
      appVersion: null,
      isOnlineReported: false,
      pendingDeactivation: false,
      deactivationRequestedAt: null,
      state: "AWAITING_SYNC",
      activatedAt: reqRow.sentAt ?? "",
      lastSeenAt: "",
      releasedAt: null,
    });
  }

  const combined = [...activationRows, ...unactivatedRows]
    .filter((item) => {
      if (stateFilter === "ALL_ACTIVE") {
        return (
          item.state === "ACTIVE" ||
          item.state === "AWAITING_SYNC" ||
          item.state === "PENDING_DEACTIVATION"
        );
      }
      if (stateFilter === "ALL") return true;
      return item.state === stateFilter;
    })
    .filter((item) => {
      if (!q) return true;
      return (
        item.companyName.toLowerCase().includes(q) ||
        item.licenseKey.toLowerCase().includes(q) ||
        item.productName.toLowerCase().includes(q) ||
        (item.machineLabel || "").toLowerCase().includes(q) ||
        item.machineFingerprint.toLowerCase().includes(q) ||
        (item.appVersion || "").toLowerCase().includes(q)
      );
    });

  return NextResponse.json({
    ok: true,
    rows: combined,
    totalCount: combined.length,
  });
}