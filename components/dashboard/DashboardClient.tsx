"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function DashboardClient() {
  const supabase = supabaseBrowser();

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    async function load() {
      // 1. Load session user
      const { data: userData } = await supabase.auth.getUser();
      const currentUser = userData?.user;

      if (!currentUser) {
        setLoading(false);
        return;
      }

      setUser(currentUser);

      // 2. Load profile from public.User table
      const { data: profileData, error } = await supabase
        .from("User")
        .select("full_name, companyname, phone")
        .eq("id", currentUser.id)
        .single();

      if (error) {
        console.error("Profile load error:", error);
      }

      setProfile(profileData || null);
      setLoading(false);
    }

    load();
  }, [supabase]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-6xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading your dashboard…
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-6xl mx-auto bg-white border border-red-200 rounded-2xl p-8 text-sm font-bold text-red-700 shadow-2xs">
          Unable to load your account details.
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-6xl mx-auto p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Client Portal
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Client <span className="text-[#2563EB]">Dashboard</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              View your account profile details and license overview.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold self-start sm:self-auto">
            Account Active
          </span>
        </div>

        {/* Account Details Card */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
            Account Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-700">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Email
              </p>
              <p className="font-bold text-[#0A1628] mt-1 break-all m-0">
                {user.email}
              </p>
            </div>

            {profile && (
              <>
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                    Name
                  </p>
                  <p className="font-bold text-[#0A1628] mt-1 m-0">
                    {profile.full_name || "—"}
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                    Company
                  </p>
                  <p className="font-bold text-[#0A1628] mt-1 m-0">
                    {profile.companyname || "—"}
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                    Phone
                  </p>
                  <p className="font-bold text-[#0A1628] mt-1 m-0">
                    {profile.phone || "—"}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Licenses Card */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-2">
          <h2 className="text-xl font-extrabold text-[#0A1628] m-0">
            Your Licenses
          </h2>
          <p className="text-sm text-slate-600 m-0">
            License list coming soon…
          </p>
        </div>
      </div>
    </div>
  );
}