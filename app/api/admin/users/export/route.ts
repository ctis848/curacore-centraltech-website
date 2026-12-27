import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

function csvCell(value: unknown): string {
  const raw = value == null ? "" : String(value);
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(req: Request) {
  // Replace with your actual CentralCore admin session + users.manage check.
  // const auth = await requireAdminPermission(req, "users.manage");
  // if (!auth.ok) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  void req;

  const { data, error } = await supabaseAdmin
    .from("User")
    .select(
      "id, email, fullName, full_name, phone, role, status, permissions, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = data ?? [];
  const header = "id,email,fullName,phone,role,status,permissions,createdAt";
  const lines = rows.map((r) =>
    [
      csvCell(r.id),
      csvCell(r.email),
      csvCell(r.fullName ?? r.full_name),
      csvCell(r.phone),
      csvCell(r.role),
      csvCell(r.status),
      csvCell(Array.isArray(r.permissions) ? r.permissions.join("|") : ""),
      csvCell(r.created_at),
    ].join(",")
  );

  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse([header, ...lines].join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="centralcore-users-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}