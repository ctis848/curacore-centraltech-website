import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  // TODO: Enforce your CentralCore admin session + users.manage check here.
  const { id } = await context.params;
  const body = await req.json().catch(() => null);

  const updates: Record<string, unknown> = {};
  if (typeof body?.role === "string" && ["admin", "staff", "tenant"].includes(body.role)) {
    updates.role = body.role;
  }
  if (typeof body?.status === "string" && ["active", "disabled"].includes(body.status)) {
    updates.status = body.status;
  }
  if (Array.isArray(body?.permissions)) {
    updates.permissions = body.permissions.map((p: unknown) => String(p));
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid fields to update." }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("User")
    .update(updates)
    .eq("id", id)
    .select("id, fullName, email, phone, role, status, permissions, createdAt")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (typeof updates.status === "string") {
    await supabaseAdmin.auth.admin.updateUserById(id, {
      ban_duration: updates.status === "disabled" ? "876000h" : "none",
    });
  }

  return NextResponse.json({ ok: true, user: data });
}