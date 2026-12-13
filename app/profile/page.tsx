export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";

export default async function ProfilePage() {
  const supabase = supabaseServer();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    redirect("/auth/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("name, role")
    .eq("id", user.id)
    .single();

  if (profileError) {
    console.error("Error loading profile:", profileError.message);
  }

  return (
    <div className="max-w-2xl mx-auto mt-6 bg-white border border-slate-200 shadow-2xs rounded-3xl p-6 sm:p-8 space-y-6 text-[#0A1628]">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Account
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
            My <span className="text-[#2563EB]">Profile</span>
          </h1>
        </div>

        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200 self-start sm:self-auto">
          {profile?.role ?? "User"}
        </span>
      </div>

      <div className="space-y-3 text-sm">
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
          <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Email
          </span>
          <span className="font-bold text-[#0A1628] break-all mt-1 block">
            {user.email}
          </span>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
          <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Name
          </span>
          <span className="font-bold text-[#0A1628] mt-1 block">
            {profile?.name ?? "—"}
          </span>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
          <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
            Role
          </span>
          <span className="font-bold text-[#0A1628] mt-1 block">
            {profile?.role ?? "User"}
          </span>
        </div>
      </div>
    </div>
  );
}