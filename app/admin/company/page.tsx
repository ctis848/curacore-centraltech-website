"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Company {
  id: string;
  name: string;
  license_count: number;
  renewal_date: string | null;
  annual_price: number;
  created_at: string;
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCompanies();
  }, []);

  async function loadCompanies() {
    try {
      setLoading(true);
      setError(null);

      const res = await fetch("/api/admin/companies");
      const json = await res.json();

      if (!json.success) {
        setError(json.message || "Failed to load companies");
        setLoading(false);
        return;
      }

      setCompanies(json.companies || []);
      setLoading(false);
    } catch (err) {
      console.error("Companies load error:", err);
      setError("Unexpected error loading companies");
      setLoading(false);
    }
  }

  const getStatusBadge = (company: Company) => {
    if (!company.renewal_date)
      return "bg-slate-100 text-slate-700 border-slate-200";

    const today = new Date();
    const renewal = new Date(company.renewal_date);

    if (renewal < today)
      return "bg-red-50 text-red-700 border-red-200";

    const diff = Math.ceil(
      (renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diff <= 14)
      return "bg-amber-50 text-amber-800 border-amber-200";

    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  };

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-6xl mx-auto bg-white border border-red-200 rounded-2xl p-6 text-red-700 text-sm font-semibold shadow-2xs">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-6xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Organizations
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Companies <span className="text-[#2563EB]">Directory</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Track licensed organizations, renewal schedules, and registered machines.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Companies:</span>
            <span>{companies.length}</span>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading companies…
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-2xl shadow-2xs border border-slate-200">
            <table className="min-w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th className="px-4 py-3.5 text-left font-bold">Company</th>
                  <th className="px-4 py-3.5 text-left font-bold">Licenses</th>
                  <th className="px-4 py-3.5 text-left font-bold">
                    Renewal Date
                  </th>
                  <th className="px-4 py-3.5 text-left font-bold">Status</th>
                  <th className="px-4 py-3.5 text-left font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {companies.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50/80 transition"
                  >
                    <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                      {c.name}
                    </td>

                    <td className="px-4 py-3.5 font-semibold text-slate-800">
                      {c.license_count}
                    </td>

                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                      {c.renewal_date
                        ? new Date(c.renewal_date).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-3 py-1 text-xs font-bold rounded-full border ${getStatusBadge(
                          c
                        )}`}
                      >
                        {c.renewal_date
                          ? new Date(c.renewal_date) < new Date()
                            ? "Overdue"
                            : "Active"
                          : "Unknown"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Link
                        href={`/admin/company/${c.id}/machines`}
                        className="inline-flex items-center px-3.5 py-1.5 bg-[#0A1628] text-white rounded-full hover:bg-slate-800 text-xs font-bold transition"
                      >
                        View Machines
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}