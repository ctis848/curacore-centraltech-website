import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const activationId = String(id || "").trim();

  if (!activationId) {
    return NextResponse.json(
      { ok: false, error: "Activation id is required." },
      { status: 400 }
    );
  }

  const { data: existing, error: findErr } = await supabaseAdmin
    .from("license_activations")
    .select("id, state")
    .eq("id", activationId)
    .maybeSingle();

  if (findErr) {
    return NextResponse.json(
      { ok: false, error: findErr.message },
      { status: 500 }
    );
  }

  if (!existing) {
    return NextResponse.json(
      { ok: false, error: "Activation record not found." },
      { status: 404 }
    );
  }

  if (existing.state !== "ACTIVE") {
    return NextResponse.json(
      {
        ok: false,
        error: `Cannot release activation in state ${existing.state}.`,
      },
      { status: 409 }
    );
  }

  const nowIso = new Date().toISOString();

  const { data: updated, error: updErr } = await supabaseAdmin
    .from("license_activations")
    .update({
      state: "RELEASED",
      released_at: nowIso,
      last_seen_at: nowIso,
    })
    .eq("id", activationId)
    .eq("state", "ACTIVE")
    .select("id, state, released_at")
    .maybeSingle();

  if (updErr) {
    return NextResponse.json(
      { ok: false, error: updErr.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    activation: updated,
  });
}