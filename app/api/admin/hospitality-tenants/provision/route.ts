import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const tenantId = String(body?.tenantId || "").trim();
  const targetDomain = String(body?.targetDomain || "").trim().toLowerCase();
  const starterRef = String(body?.starterRef || process.env.HOSPITALITY_STARTER_SHA || "").trim();

  if (!tenantId || !targetDomain || !/^[a-f0-9]{7,40}$/i.test(starterRef)) {
    return NextResponse.json(
      { error: "tenantId, targetDomain, and a pinned commit SHA starterRef are required." },
      { status: 400 }
    );
  }

  const githubToken = process.env.GITHUB_PROVISION_TOKEN;
  const repo = process.env.GITHUB_HOSPITALITY_REPO; // e.g. "ctistech/centralcore-hospitality-starter"
  if (!githubToken || !repo) {
    return NextResponse.json(
      { error: "Provisioning runner is not configured." },
      { status: 500 }
    );
  }

  const idempotencyKey = crypto
    .createHash("sha256")
    .update(`${tenantId}:${targetDomain}:${starterRef}`)
    .digest("hex");

  const ghRes = await fetch(
    `https://api.github.com/repos/${repo}/actions/workflows/provision-hospitality-client.yml/dispatches`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${githubToken}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ref: "main",
        inputs: {
          tenant_id: tenantId,
          target_domain: targetDomain,
          starter_sha: starterRef,
          idempotency_key: idempotencyKey,
        },
      }),
    }
  );

  if (!ghRes.ok) {
    const errText = await ghRes.text().catch(() => "");
    return NextResponse.json(
      { error: `Workflow dispatch failed (${ghRes.status}): ${errText}` },
      { status: 502 }
    );
  }

  await supabaseAdmin
    .schema("hospitality")
    .from("audit_logs")
    .insert({
      tenant_id: tenantId,
      action: "PROVISION_DISPATCHED",
      resource_type: "tenant_deployment",
      resource_id: idempotencyKey,
      metadata: { targetDomain, starterRef },
    });

  return NextResponse.json({
    accepted: true,
    idempotencyKey,
    tenantId,
    targetDomain,
    starterRef,
  });
}