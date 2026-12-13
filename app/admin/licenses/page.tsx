"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Company {
  id: string;
  name: string;
  license_count: number;
  annual_price: number;
  renewal_date: string | null;
}

export default function AdminLicenseManagementPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadCompanies() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/licenses/list");
      const data = await res.json();
      setCompanies(Array.isArray(data) ? data : data.companies || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCompanies();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        {/* PAGE HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Administration
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              License Management{" "}
              <span className="text-[#2563EB]">Dashboard</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Overview of companies, license counts, annual fees, and renewal cycles.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Companies:</span>
            <span>{companies.length}</span>
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading companies…
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && companies.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            No companies found.
          </div>
        )}

        {/* TABLE */}
        {!loading && companies.length > 0 && (
          <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-2xs">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th className="px-5 py-3.5 font-bold">Company</th>
                  <th className="px-5 py-3.5 font-bold">Licenses</th>
                  <th className="px-5 py-3.5 font-bold">Annual Fee</th>
                  <th className="px-5 py-3.5 font-bold">Renewal Date</th>
                  <th className="px-5 py-3.5 font-bold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {companies.map((c) => (
                  <tr
                    key={c.id}
                    className="hover:bg-slate-50/80 transition"
                  >
                    <td className="px-5 py-3.5 font-bold text-[#0A1628]">
                      {c.name}
                    </td>

                    <td className="px-5 py-3.5 font-semibold text-slate-800">
                      {c.license_count}
                    </td>

                    <td className="px-5 py-3.5 text-[#2563EB] font-extrabold">
                      ₦{Number(c.annual_price).toLocaleString()}
                    </td>

                    <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                      {c.renewal_date
                        ? new Date(c.renewal_date).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <Link
                        href={`/admin/licenses/${c.id}`}
                        className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#0A1628] text-white text-xs font-bold shadow-2xs hover:bg-slate-800 transition"
                      >
                        Manage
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