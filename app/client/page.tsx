"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

function resolveRenewalDate(rawDate: string | null | undefined): Date | null {
  if (!rawDate) return null;
  const renewal = new Date(rawDate);
  if (Number.isNaN(renewal.getTime())) return null;

  const today = new Date();
  if (renewal < today) {
    renewal.setFullYear(renewal.getFullYear() + 1);
  }
  return renewal;
}

export default function ClientDashboardPage() {
  const supabase = supabaseBrowser();

  const [company, setCompany] = useState<any>(null);
  const [nextRenewal, setNextRenewal] = useState<Date | null>(null);
  const [daysRemaining, setDaysRemaining] = useState<number>(0);
  const [renewalStatus, setRenewalStatus] =
    useState<"DUE" | "NOT_DUE">("NOT_DUE");
  const [renewalCount, setRenewalCount] = useState<number>(0);

  useEffect(() => {
    async function loadDashboard() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const user = session?.user;
      if (!user) return;

      const userId = user.id;

      // Get company membership
      const { data: membership } = await supabase
        .from("user_companies")
        .select("company_id")
        .eq("user_id", userId)
        .single();

      if (!membership?.company_id) return;

      // Get company details (includes renewal_date)
      const { data: companyData } = await supabase
        .from("companies")
        .select("*")
        .eq("id", membership.company_id)
        .single();

      setCompany(companyData);

      // Get license renewal info
      const { data: renewalData } = await supabase
        .from("License")
        .select("annualFeePaidUntil, renewalCount")
        .eq("userId", userId)
        .eq("status", "ACTIVE")
        .order("annualFeePaidUntil", { ascending: false })
        .limit(1);

      let rawRenewalDate: string | null = companyData?.renewal_date ?? null;

      if (renewalData && renewalData.length > 0) {
        const license = renewalData[0];
        setRenewalCount(license.renewalCount ?? 0);
        if (license.annualFeePaidUntil) {
          rawRenewalDate = license.annualFeePaidUntil;
        }
      }

      // Resolve using the same auto-forward logic as Renew Annual Payment
      const nextDate = resolveRenewalDate(rawRenewalDate);
      if (nextDate) {
        setNextRenewal(nextDate);

        const today = new Date();
        const diff = Math.ceil(
          (nextDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
        );

        setDaysRemaining(diff);
        setRenewalStatus(diff <= 0 ? "DUE" : "NOT_DUE");
      }
    }

    loadDashboard();
  }, [supabase]);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Client Overview
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Client <span className="text-[#2563EB]">Dashboard</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Overview of your organization, license allowance, and annual renewal status.
            </p>
          </div>

          {nextRenewal && (
            <span
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border self-start sm:self-auto ${
                renewalStatus === "DUE"
                  ? "bg-red-50 text-red-700 border-red-200"
                  : "bg-emerald-50 text-emerald-700 border-emerald-200"
              }`}
            >
              <span>Renewal Status:</span>
              <span>{renewalStatus === "DUE" ? "DUE / OVERDUE" : "ACTIVE"}</span>
            </span>
          )}
        </div>

        {/* Company Cards */}
        <div className="grid gap-5 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          <DashboardCard title="Company Name" value={company?.name ?? "—"} />

          <DashboardCard
            title="Annual Fee"
            value={
              company?.annual_price
                ? company.annual_price.toLocaleString("en-NG", {
                    style: "currency",
                    currency: "NGN",
                  })
                : "—"
            }
          />

          <DashboardCard
            title="Next Renewal Date"
            value={nextRenewal ? nextRenewal.toLocaleDateString() : "—"}
            highlight
          />

          <DashboardCard
            title="Total Licenses Allowed"
            value={company?.license_count ?? "—"}
          />

          <DashboardCard title="Total Renewals" value={renewalCount} />
        </div>

        {/* Renewal Countdown */}
        {nextRenewal && (
          <div className="p-8 sm:p-10 rounded-3xl shadow-2xs bg-white text-center border border-slate-200 space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Annual Maintenance Window
            </div>

            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest pt-2 m-0">
              Days Remaining Until Renewal
            </p>

            <p
              className={`mt-2 text-6xl sm:text-7xl font-extrabold m-0 ${
                daysRemaining <= 7
                  ? "text-red-600"
                  : daysRemaining <= 30
                  ? "text-amber-600"
                  : "text-emerald-600"
              }`}
            >
              {daysRemaining}
            </p>

            <p className="text-slate-600 mt-3 text-sm m-0">
              {daysRemaining > 0
                ? "before your annual maintenance fee is due"
                : "Payment is due or overdue"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function DashboardCard({
  title,
  value,
  highlight = false,
}: {
  title: string;
  value: any;
  highlight?: boolean;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-2xs border border-slate-200 p-6 hover:border-slate-300 transition">
      <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider m-0">
        {title}
      </h2>
      <p
        className={`mt-3 text-2xl sm:text-3xl font-extrabold break-words m-0 ${
          highlight ? "text-[#2563EB]" : "text-[#0A1628]"
        }`}
      >
        {value}
      </p>
    </div>
  );
}