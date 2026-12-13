"use client";

import { useEffect, useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

// -----------------------------------------------------
// TYPES
// -----------------------------------------------------
interface LicenseRow {
  id: string;
  productName: string | null;
  licenseKey: string;
  expiresAt: string | null;
  clientId: string | null;
  userId: string | null;
  status: string;
  createdAt: string;
}

// -----------------------------------------------------
// MAIN COMPONENT
// -----------------------------------------------------
export default function RenewalAnalyticsPage() {
  const supabase = supabaseBrowser();

  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [year, setYear] = useState("All Years");

  // -----------------------------------------------------
  // LOAD LICENSE DATA
  // -----------------------------------------------------
  useEffect(() => {
    async function load() {
      setLoading(true);

      const { data, error } = await supabase
        .from("License")
        .select("*")
        .order("expires_at", { ascending: true });

      if (error) {
        console.error("Analytics fetch error:", error);
        setLoading(false);
        return;
      }

      const formatted: LicenseRow[] = (data || []).map((r: any) => ({
        id: r.id,
        productName: r.productName ?? null,
        licenseKey: r.licenseKey,
        expiresAt: r.expires_at ?? null,
        clientId: r.clientId ?? null,
        userId: r.user_id ?? null,
        status: r.status,
        createdAt: r.created_at,
      }));

      setLicenses(formatted);
      setLoading(false);
    }

    load();
  }, [supabase]);

  // -----------------------------------------------------
  // AVAILABLE YEARS
  // -----------------------------------------------------
  const years = useMemo(() => {
    const set = new Set<string>();

    licenses.forEach((lic) => {
      if (lic.expiresAt) {
        set.add(new Date(lic.expiresAt).getFullYear().toString());
      }
    });

    return ["All Years", ...Array.from(set).sort()];
  }, [licenses]);

  // -----------------------------------------------------
  // FILTER BY YEAR
  // -----------------------------------------------------
  const filteredLicenses = useMemo(() => {
    if (year === "All Years") return licenses;

    return licenses.filter((lic) => {
      if (!lic.expiresAt) return false;
      return new Date(lic.expiresAt).getFullYear().toString() === year;
    });
  }, [licenses, year]);

  // -----------------------------------------------------
  // MONTHLY ANALYTICS
  // -----------------------------------------------------
  const monthlyData = useMemo(() => {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const map: Record<
      string,
      { total: number; dueSoon: number; expired: number }
    > = {};

    months.forEach((m) => {
      map[m] = { total: 0, dueSoon: 0, expired: 0 };
    });

    filteredLicenses.forEach((lic) => {
      if (!lic.expiresAt) return;

      const exp = new Date(lic.expiresAt);
      const month = months[exp.getMonth()];

      map[month].total++;

      const now = new Date();
      const diff = exp.getTime() - now.getTime();
      const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

      if (days > 0 && days <= 30) {
        map[month].dueSoon++;
      } else if (days < 0) {
        map[month].expired++;
      }
    });

    return map;
  }, [filteredLicenses]);

  // -----------------------------------------------------
  // SUMMARY TOTALS
  // -----------------------------------------------------
  const summary = useMemo(() => {
    let total = 0;
    let dueSoon = 0;
    let expired = 0;

    Object.values(monthlyData).forEach((m) => {
      total += m.total;
      dueSoon += m.dueSoon;
      expired += m.expired;
    });

    return { total, dueSoon, expired };
  }, [monthlyData]);

  // -----------------------------------------------------
  // RENDER
  // -----------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Insights
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Renewal <span className="text-[#2563EB]">Analytics</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Track monthly license renewals, upcoming expirations, and overdue licenses by year.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold">
              {loading ? "Loading…" : `${filteredLicenses.length} Licenses`}
            </span>

            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="px-4 py-2.5 text-sm font-semibold border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <SummaryCard
            title="Total Renewals"
            value={summary.total}
            color="navy"
          />
          <SummaryCard
            title="Due Soon (≤ 30 days)"
            value={summary.dueSoon}
            color="blue"
          />
          <SummaryCard
            title="Expired"
            value={summary.expired}
            color="red"
          />
        </div>

        {/* MONTHLY TABLE */}
        <div className="overflow-x-auto bg-white shadow-2xs rounded-2xl border border-slate-200">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider sticky top-0 z-10">
                <th className="px-4 py-3.5 font-bold">Month</th>
                <th className="px-4 py-3.5 font-bold">Total Renewals</th>
                <th className="px-4 py-3.5 font-bold">Due Soon</th>
                <th className="px-4 py-3.5 font-bold">Expired</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {Object.entries(monthlyData).map(([month, stats]) => (
                <tr
                  key={month}
                  className="hover:bg-slate-50/80 transition"
                >
                  <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                    {month}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-700">
                    {stats.total}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                      {stats.dueSoon}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                      {stats.expired}
                    </span>
                  </td>
                </tr>
              ))}

              {Object.keys(monthlyData).length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No renewal analytics available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------
// SUMMARY CARD COMPONENT
// -----------------------------------------------------
function SummaryCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: "navy" | "blue" | "red";
}) {
  const colors = {
    navy: "text-[#0A1628]",
    blue: "text-[#2563EB]",
    red: "text-red-600",
  };

  return (
    <div className="p-6 bg-white shadow-2xs rounded-2xl border border-slate-200 hover:border-slate-300 transition">
      <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
        {title}
      </p>
      <p className={`text-3xl font-extrabold mt-2 m-0 ${colors[color]}`}>
        {value}
      </p>
    </div>
  );
}