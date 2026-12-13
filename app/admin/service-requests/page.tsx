"use client";

import { useEffect, useState } from "react";
import { FiEye, FiFileText, FiCreditCard } from "react-icons/fi";

interface ServiceRequest {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  serviceType: string;
  description: string;
  preferredDate: string | null;
  location: string;
  status: string;
  created_at: string;
}

export default function AdminServiceRequestsPage() {
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/service-request/list", {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store",
        });

        const contentType = res.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
          setError("Invalid server response. Check admin authentication.");
          return;
        }

        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Unable to load service requests");
          return;
        }

        setRequests(json.data || []);
      } catch (e) {
        console.error("Fetch error:", e);
        setError("Network error while loading service requests");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Support Administration
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              On‑Site Service <span className="text-[#2563EB]">Requests</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Review incoming client support requests, issue proforma quotes, and generate final invoices.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Requests:</span>
            <span>{loading ? "…" : requests.length}</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-2xs overflow-hidden border border-slate-200">
          {/* LOADING STATE */}
          {loading && (
            <div className="p-10 text-center text-sm text-slate-600">
              Loading service requests...
            </div>
          )}

          {/* ERROR STATE */}
          {error && !loading && (
            <div className="p-10 text-center text-sm font-bold text-red-700">
              {error}
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && requests.length === 0 && (
            <div className="p-10 text-center text-sm text-slate-500">
              No service requests yet.
            </div>
          )}

          {/* TABLE */}
          {!loading && !error && requests.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                    <th className="px-4 py-3.5 font-bold">Company</th>
                    <th className="px-4 py-3.5 font-bold">Contact</th>
                    <th className="px-4 py-3.5 font-bold">Service</th>
                    <th className="px-4 py-3.5 font-bold">Status</th>
                    <th className="px-4 py-3.5 font-bold">Created</th>
                    <th className="px-4 py-3.5 font-bold">Preferred Date</th>
                    <th className="px-4 py-3.5 font-bold">Description</th>
                    <th className="px-4 py-3.5 font-bold">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {requests.map((r) => {
                    const normalizedStatus = r.status.toLowerCase();
                    const statusBadgeClass =
                      normalizedStatus === "pending"
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : normalizedStatus === "completed" ||
                          normalizedStatus === "paid"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-slate-100 text-slate-700 border-slate-200";

                    return (
                      <tr
                        key={r.id}
                        className="hover:bg-slate-50/80 transition align-top"
                      >
                        <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                          {r.companyName}
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-[#0A1628]">
                            {r.contactName}
                          </div>
                          <div className="text-xs text-slate-500 break-all">
                            {r.email}
                          </div>
                          <div className="text-xs text-slate-500">{r.phone}</div>
                        </td>

                        <td className="px-4 py-3.5 font-medium text-slate-700">
                          {r.serviceType}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${statusBadgeClass}`}
                          >
                            {r.status.toUpperCase()}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                          {new Date(r.created_at).toLocaleString()}
                        </td>

                        <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                          {r.preferredDate
                            ? new Date(r.preferredDate).toLocaleDateString()
                            : "—"}
                        </td>

                        <td className="px-4 py-3.5 max-w-xs">
                          <div className="line-clamp-3 text-xs text-slate-700">
                            {r.description}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap space-y-1.5">
                          {/* VIEW DETAILS */}
                          <a
                            href={`/admin/service-requests/${r.id}`}
                            className="flex items-center gap-1.5 text-[#2563EB] hover:underline text-xs font-bold transition"
                          >
                            <FiEye size={13} /> View
                          </a>

                          {/* PROFORMA */}
                          <a
                            href={`/admin/service-requests/${r.id}/proforma`}
                            className="flex items-center gap-1.5 text-[#0A1628] hover:underline text-xs font-bold transition"
                          >
                            <FiFileText size={13} /> Proforma
                          </a>

                          {/* INVOICE */}
                          <a
                            href={`/admin/service-requests/${r.id}/invoice`}
                            className="flex items-center gap-1.5 text-emerald-700 hover:underline text-xs font-bold transition"
                          >
                            <FiCreditCard size={13} /> Invoice
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}