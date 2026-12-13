"use client";

import { useEffect, useMemo, useState } from "react";
import PaymentModal from "@/components/client/payments/modal";
import EmptyState from "@/components/client/payments/empty";

export default function ServicePaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    setLoading(true);

    const res = await fetch("/api/client/service-payments");
    const json = await res.json();

    if (json.success) {
      setPayments(json.data);
    }

    setLoading(false);
  }

  const filtered = useMemo(() => {
    const s = search.toLowerCase();

    return payments.filter((p) => {
      const matchesSearch =
        (p.reference ?? "").toLowerCase().includes(s) ||
        (p.status ?? "").toLowerCase().includes(s) ||
        (p.purpose ?? "").toLowerCase().includes(s);

      const matchesStatus =
        statusFilter === "ALL" ||
        (p.status ?? "").toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [payments, search, statusFilter]);

  const [selected, setSelected] = useState<any | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Service Billing
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Service <span className="text-[#2563EB]">Payments</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Review service payment transactions, filter by reference or status, and view payment details.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Matching Payments:</span>
            <span>{filtered.length}</span>
          </div>
        </div>

        {/* Filters */}
        <div className="p-5 sm:p-6 bg-white rounded-2xl shadow-2xs border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Search by reference, status, or purpose..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="md:col-span-2 w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3.5 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="ALL">All Status</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {/* Table */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading service payments…
          </div>
        )}
        {!loading && filtered.length === 0 && <EmptyState />}

        {!loading && filtered.length > 0 && (
          <div className="overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th className="px-4 py-3.5 font-bold">Date</th>
                  <th className="px-4 py-3.5 font-bold">Amount</th>
                  <th className="px-4 py-3.5 font-bold">Reference</th>
                  <th className="px-4 py-3.5 font-bold">Status</th>
                  <th className="px-4 py-3.5 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {filtered.map((p) => {
                  const isSuccess = (p.status || "").toLowerCase() === "success";
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/80 transition"
                    >
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {new Date(p.created_at).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 font-extrabold text-[#0A1628] whitespace-nowrap">
                        ₦{Number(p.amount).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-800 break-all">
                        {p.reference}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                            isSuccess
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-red-50 text-red-700 border-red-200"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelected(p)}
                          className="px-3.5 py-1.5 bg-[#0A1628] text-white rounded-full hover:bg-slate-800 text-xs font-bold transition"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <PaymentModal payment={selected} onClose={() => setSelected(null)} />
      </div>
    </div>
  );
}