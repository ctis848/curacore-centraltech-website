"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import Link from "next/link";

interface LicenseRequest {
  id: string;
  userId: string;
  productName: string;
  requestKey: string;
  status: string;
  requestedAt: string;
  notes: string | null;
  processedat?: string | null;
  processedby?: string | null;
}

export default function LicenseRequestHistoryPage() {
  const supabase = supabaseBrowser();

  const [requests, setRequests] = useState<LicenseRequest[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadRequests() {
    setLoading(true);

    const { data, error } = await supabase
      .from("LicenseRequest")
      .select("*")
      .order("requestedAt", { ascending: false });

    if (!error && data) {
      setRequests(data);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadRequests();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Client Portal
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              My License <span className="text-[#2563EB]">Requests</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Track submitted license requests, approval statuses, and generated keys.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Requests:</span>
            <span>{loading ? "…" : requests.length}</span>
          </div>
        </div>

        {/* LOADING & EMPTY STATES */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading your requests…
          </div>
        )}

        {!loading && requests.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            You have not submitted any license requests yet.
          </div>
        )}

        {/* TABLE */}
        {!loading && requests.length > 0 && (
          <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-2xs">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th className="px-4 py-3.5 font-bold">Product</th>
                  <th className="px-4 py-3.5 font-bold">Request Key</th>
                  <th className="px-4 py-3.5 font-bold">Status</th>
                  <th className="px-4 py-3.5 font-bold">Requested At</th>
                  <th className="px-4 py-3.5 font-bold">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {requests.map((req) => (
                  <tr
                    key={req.id}
                    className="hover:bg-slate-50/80 transition"
                  >
                    <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                      {req.productName}
                    </td>

                    <td className="px-4 py-3.5 font-mono text-xs text-slate-800 break-all">
                      {req.requestKey}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                          req.status === "PENDING"
                            ? "bg-amber-50 text-amber-800 border-amber-200"
                            : req.status === "APPROVED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                      {new Date(req.requestedAt).toLocaleString()}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <Link
                        href={`/client/license-request/history/${req.id}`}
                        className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 transition"
                      >
                        View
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