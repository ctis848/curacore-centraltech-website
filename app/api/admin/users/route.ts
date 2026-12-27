import crypto from "crypto";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { ROLE_DEFAULT_PERMISSIONS } from "@/lib/admin/permissions";

type DbUserRow = {
  id: string;
  fullName: string | null;
  full_name?: string | null;
  email: string | null;
  phone: string | null;
  role: string | null;
  status: string | null;
  permissions: string[] | null;
  created_at: string;
};

function normalizeUserRow(row: DbUserRow) {
  return {
    id: row.id,
    fullName: row.fullName ?? row.full_name ?? null,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    permissions: Array.isArray(row.permissions) ? row.permissions : [],
    createdAt: row.created_at,
  };
}

export async function GET() {
  // TODO: Enforce your CentralCore admin session + users.manage check here.
  const { data, error } = await supabaseAdmin
    .from("User")
    .select(
      "id, fullName, full_name, email, phone, role, status, permissions, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = ((data ?? []) as DbUserRow[]).map(normalizeUserRow);
  return NextResponse.json({ data: rows });
}

export async function POST(req: Request) {
  // TODO: Enforce your CentralCore admin session + users.manage check here.
  const body = await req.json().catch(() => null);

  const fullName = String(body?.fullName || "").trim();
  const email = String(body?.email || "").trim().toLowerCase();
  const phone = body?.phone ? String(body.phone).trim() : null;
  const role = ["admin", "staff", "tenant"].includes(String(body?.role))
    ? String(body.role)
    : "staff";
  const status = body?.status === "disabled" ? "disabled" : "active";
  const password =
    typeof body?.password === "string" && body.password.length >= 8
      ? body.password
      : crypto.randomBytes(12).toString("base64url");

  const permissions: string[] = Array.isArray(body?.permissions)
    ? body.permissions.map((p: unknown) => String(p))
    : ROLE_DEFAULT_PERMISSIONS[role] ?? [];

  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  const { data: authCreated, error: authErr } =
    await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName || null, role },
    });

  if (authErr || !authCreated.user) {
    return NextResponse.json(
      { error: authErr?.message || "Failed to create auth account." },
      { status: 400 }
    );
  }

  const authUserId = authCreated.user.id;

  const { data: profile, error: dbErr } = await supabaseAdmin
    .from("User")
    .upsert(
      {
        id: authUserId,
        auth_user_id: authUserId,
        fullName: fullName || null,
        full_name: fullName || null,
        email,
        phone,
        role,
        status,
        permissions,
      },
      { onConflict: "id" }
    )
    .select(
      "id, fullName, full_name, email, phone, role, status, permissions, created_at"
    )
    .single();

  if (dbErr) {
    return NextResponse.json({ error: dbErr.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    user: normalizeUserRow(profile as DbUserRow),
    generatedPassword: body?.password ? undefined : password,
  });
}