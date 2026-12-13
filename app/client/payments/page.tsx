"use client";

import { useEffect, useMemo, useState } from "react";
import PaymentModal from "@/components/client/payments/modal";
import EmptyState from "@/components/client/payments/empty";

export type ClientPayment = {
  id: string;
  client_id: string;
  amount: number;
  currency: string | null;
  status: string | null;
  reference: string | null;
  gateway: string | null;
  purpose: string | null;
  created_at: string | null;
};

export default function ClientPaymentsPage() {
  const [payments, setPayments] = useState<ClientPayment[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  const [sortField, setSortField] =
    useState<keyof ClientPayment>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [selected, setSelected] = useState<ClientPayment | null>(null);

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    setLoading(true);
    const res = await fetch("/api/client/payments");
    const json = await res.json();

    if (json.data) setPayments(json.data);

    setLoading(false);
  }

  function applyDateFilter(created: string | null) {
    if (!created) return false;
    const createdDate = new Date(created).getTime();
    if (dateFrom && createdDate < new Date(dateFrom).getTime()) return false;
    if (dateTo && createdDate > new Date(dateTo).getTime()) return false;
    return true;
  }

  function applyAmountFilter(amount: number) {
    if (minAmount && amount < Number(minAmount)) return false;
    if (maxAmount && amount > Number(maxAmount)) return false;
    return true;
  }

  const processed = useMemo(() => {
    let rows = [...payments];
    const s = search.toLowerCase();

    rows = rows.filter((p) => {
      const matchesSearch =
        (p.reference ?? "").toLowerCase().includes(s) ||
        (p.status ?? "").toLowerCase().includes(s) ||
        (p.gateway ?? "").toLowerCase().includes(s) ||
        (p.purpose ?? "").toLowerCase().includes(s);

      const matchesStatus =
        statusFilter === "ALL" ||
        (p.status ?? "").toLowerCase() === statusFilter.toLowerCase();

      return (
        matchesSearch &&
        matchesStatus &&
        applyDateFilter(p.created_at) &&
        applyAmountFilter(p.amount)
      );
    });

    rows.sort((a, b) => {
      const A = (a[sortField] ?? "").toString().toLowerCase();
      const B = (b[sortField] ?? "").toString().toLowerCase();
      if (A < B) return sortDir === "asc" ? -1 : 1;
      if (A > B) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return rows;
  }, [
    payments,
    search,
    statusFilter,
    dateFrom,
    dateTo,
    minAmount,
    maxAmount,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.ceil(processed.length / pageSize) || 1;
  const currentPage = Math.min(page, totalPages);

  const paginated = processed.slice(
    (currentPage - 1) * pageSize,
    (currentPage - 1) * pageSize + pageSize
  );

  const uniqueStatuses = Array.from(
    new Set(payments.map((p) => p.status).filter(Boolean))
  ) as string[];

  function totalAmount() {
    return processed.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  }

  function handleSort(field: keyof ClientPayment) {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  function getSortIcon(field: keyof ClientPayment) {
    if (sortField !== field) return "";
    return sortDir === "asc" ? " ▲" : " ▼";
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Client Billing
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              My <span className="text-[#2563EB]">Payments</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Review payment transactions, filter by reference or amount, and inspect receipt details.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Matching Records:</span>
            <span>{processed.length}</span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-2xl shadow-2xs border border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Total Records
            </p>
            <p className="text-3xl font-extrabold text-[#0A1628] mt-1.5 m-0">
              {processed.length}
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-2xs border border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Total Amount
            </p>
            <p className="text-3xl font-extrabold text-[#2563EB] mt-1.5 m-0">
              ₦{totalAmount().toLocaleString()}
            </p>
          </div>
        </div>

        {/* Filters Section */}
        <div className="p-5 sm:p-6 bg-white rounded-2xl shadow-2xs border border-slate-200 space-y-5">
          <input
            type="text"
            placeholder="Search by reference, status, gateway, or purpose..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          {/* Date + Amount Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Date From
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Date To
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Min Amount
              </label>
              <input
                type="number"
                placeholder="0"
                value={minAmount}
                onChange={(e) => {
                  setMinAmount(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Max Amount
              </label>
              <input
                type="number"
                placeholder="Any"
                value={maxAmount}
                onChange={(e) => {
                  setMaxAmount(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="ALL">All Status</option>
              {uniqueStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading payments…
          </div>
        )}
        {!loading && processed.length === 0 && <EmptyState />}

        {!loading && processed.length > 0 && (
          <div className="overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th
                    className="px-4 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("created_at")}
                  >
                    Date{getSortIcon("created_at")}
                  </th>
                  <th
                    className="px-4 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("amount")}
                  >
                    Amount{getSortIcon("amount")}
                  </th>
                  <th className="px-4 py-3.5 font-bold">Reference</th>
                  <th className="px-4 py-3.5 font-bold">Status</th>
                  <th className="px-4 py-3.5 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {paginated.map((p) => {
                  const isSuccess = (p.status || "").toLowerCase() === "success";
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/80 transition"
                    >
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {p.created_at
                          ? new Date(p.created_at).toLocaleString()
                          : "—"}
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

        {/* Pagination */}
        {processed.length > pageSize && (
          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
              className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full disabled:opacity-40 hover:bg-slate-100 transition"
            >
              Previous
            </button>

            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
              className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full disabled:opacity-40 hover:bg-slate-100 transition"
            >
              Next
            </button>
          </div>
        )}

        <PaymentModal payment={selected} onClose={() => setSelected(null)} />
      </div>
    </div>
  );
}