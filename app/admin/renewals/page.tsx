"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Toast from "@/components/Toast";

interface CompanyRow {
  id: string;
  name: string;
  annual_price: number;
  renewal_date: string | null;
  license_count: number;
  created_at: string;
}

export default function RenewalsPage() {
  const [companies, setCompanies] = useState<CompanyRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [totalCount, setTotalCount] = useState(0);

  const [selected, setSelected] = useState<string[]>([]);

  const [openExpired, setOpenExpired] = useState(true);
  const [open3, setOpen3] = useState(true);
  const [open7, setOpen7] = useState(false);
  const [open30, setOpen30] = useState(false);

  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  const [sending, setSending] = useState(false);

  const showSuccess = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  // Debounce search
  useEffect(() => {
    const t = setTimeout(
      () => setDebouncedSearch(search.trim().toLowerCase()),
      300
    );
    return () => clearTimeout(t);
  }, [search]);

  // Renewal Logic
  const renewalState = useCallback((renewal_date: string | null) => {
    if (!renewal_date) return "Unknown";

    const now = new Date();
    const exp = new Date(renewal_date);

    now.setHours(0, 0, 0, 0);
    exp.setHours(0, 0, 0, 0);

    const diff = exp.getTime() - now.getTime();
    const days = Math.ceil(diff / 86400000);

    if (days < 0) return "Expired";
    if (days <= 3) return "Due in 3 days";
    if (days <= 7) return "Due in 7 days";
    if (days <= 30) return "Due in 30 days";

    return "Not in range";
  }, []);

  const rowColorClass = useCallback(
    (renewal_date: string | null) => {
      const state = renewalState(renewal_date);
      if (state === "Expired") return "bg-rose-50/50";
      if (state.includes("3 days")) return "bg-red-50/40";
      if (state.includes("7 days")) return "bg-orange-50/40";
      if (state.includes("30 days")) return "bg-amber-50/40";
      return "";
    },
    [renewalState]
  );

  const toggleSelect = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = (rows: CompanyRow[]) => {
    const ids = rows.map((r) => r.id);
    const allSelected = ids.every((id) => selected.includes(id));

    if (allSelected) {
      setSelected((prev) => prev.filter((id) => !ids.includes(id)));
    } else {
      setSelected((prev) => [...new Set([...prev, ...ids])]);
    }
  };

  const exportCSV = (rows: CompanyRow[]) => {
    if (!rows.length) return;

    const headers = [
      "Company",
      "Annual Price",
      "Renewal Date",
      "License Count",
      "Renewal State",
    ];

    const csvRows = rows.map((c) => [
      c.name,
      c.annual_price,
      c.renewal_date || "Unknown",
      c.license_count,
      renewalState(c.renewal_date),
    ]);

    const csvContent = [headers, ...csvRows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `renewals-${new Date().toISOString()}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  // Auto-email reminder
  const sendReminder = async (id: string) => {
    try {
      setSending(true);

      const res = await fetch("/api/admin/renewals/notify-company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const json = await res.json();
      showSuccess(json.message || "Reminder sent successfully");
    } finally {
      setSending(false);
    }
  };

  const bulkNotify = async (rows: CompanyRow[]) => {
    const ids = rows.map((r) => r.id);
    if (!ids.length) return showSuccess("No companies selected");

    try {
      setSending(true);

      const res = await fetch("/api/admin/renewals/bulk-notify-company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });

      const json = await res.json();
      showSuccess(json.message || "Bulk reminders sent");
    } finally {
      setSending(false);
    }
  };

  // Load companies
  const loadCompanies = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);

    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
    });

    if (debouncedSearch) params.set("search", debouncedSearch);

    const res = await fetch(`/api/admin/renewals?${params.toString()}`);
    const json = await res.json();

    if (!json.success) {
      setErrorMsg(json.message || "Failed to load renewals.");
      setLoading(false);
      return;
    }

    setCompanies(json.data || []);
    setTotalCount(json.total || 0);
    setLoading(false);
  }, [page, debouncedSearch]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  // Buckets (memoized for performance)
  const expired = useMemo(
    () => companies.filter((c) => renewalState(c.renewal_date) === "Expired"),
    [companies, renewalState]
  );

  const due3 = useMemo(
    () =>
      companies.filter((c) => renewalState(c.renewal_date).includes("3 days")),
    [companies, renewalState]
  );

  const due7 = useMemo(
    () =>
      companies.filter((c) => renewalState(c.renewal_date).includes("7 days")),
    [companies, renewalState]
  );

  const due30 = useMemo(
    () =>
      companies.filter((c) => renewalState(c.renewal_date).includes("30 days")),
    [companies, renewalState]
  );

  // Reusable table
  const renderTable = (rows: CompanyRow[]) => (
    <div className="overflow-x-auto border border-slate-200 rounded-2xl">
      <table className="w-full text-sm text-left border-collapse">
        <thead>
          <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider sticky top-0 z-10">
            <th className="px-4 py-3.5">
              <input
                type="checkbox"
                onChange={() => toggleSelectAll(rows)}
                checked={
                  rows.length > 0 &&
                  rows.every((x) => selected.includes(x.id))
                }
              />
            </th>
            <th className="px-4 py-3.5 font-bold">Company</th>
            <th className="px-4 py-3.5 font-bold">Annual Price</th>
            <th className="px-4 py-3.5 font-bold">Renewal Date</th>
            <th className="px-4 py-3.5 font-bold">Licenses</th>
            <th className="px-4 py-3.5 font-bold">Status</th>
            <th className="px-4 py-3.5 font-bold">Actions</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-200">
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={7}
                className="px-4 py-6 text-center text-slate-500 text-sm"
              >
                No companies in this renewal window.
              </td>
            </tr>
          ) : (
            rows.map((c) => {
              const state = renewalState(c.renewal_date);

              let badgeClass =
                "bg-slate-100 text-slate-700 border border-slate-200";
              if (state === "Expired") {
                badgeClass =
                  "bg-rose-50 text-rose-700 border border-rose-200";
              } else if (state.includes("3 days")) {
                badgeClass = "bg-red-50 text-red-700 border border-red-200";
              } else if (state.includes("7 days")) {
                badgeClass =
                  "bg-orange-50 text-orange-700 border border-orange-200";
              } else if (state.includes("30 days")) {
                badgeClass =
                  "bg-amber-50 text-amber-800 border border-amber-200";
              }

              return (
                <tr
                  key={c.id}
                  className={`hover:bg-slate-50/80 transition ${rowColorClass(
                    c.renewal_date
                  )}`}
                >
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={selected.includes(c.id)}
                      onChange={() => toggleSelect(c.id)}
                    />
                  </td>

                  <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                    {c.name}
                  </td>

                  <td className="px-4 py-3.5 font-semibold text-slate-700 whitespace-nowrap">
                    ₦{Number(c.annual_price).toLocaleString()}
                  </td>

                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                    {c.renewal_date
                      ? new Date(c.renewal_date).toLocaleDateString()
                      : "Unknown"}
                  </td>

                  <td className="px-4 py-3.5 font-semibold text-slate-700">
                    {c.license_count}
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${badgeClass}`}
                    >
                      {state}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={sending}
                        onClick={() => sendReminder(c.id)}
                        className={`px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 hover:bg-blue-100 font-bold text-xs transition ${
                          sending ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        Remind
                      </button>

                      <Link
                        href={`/admin/renewals/${c.id}`}
                        className="px-3 py-1 rounded-full bg-[#0A1628] text-white hover:bg-slate-800 font-bold text-xs transition"
                      >
                        View
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Renewal Management
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Subscription <span className="text-[#2563EB]">Renewals</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Monitor expired and upcoming annual renewals, send reminders, and export CSV reports.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Companies:</span>
            <span>{loading ? "…" : totalCount}</span>
          </div>
        </div>

        {/* SEARCH */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <input
            type="text"
            placeholder="Search by company name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl w-full max-w-md focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          {selected.length > 0 && (
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#0A1628] border border-slate-200 text-xs font-bold self-start sm:self-auto">
              Selected: {selected.length}
            </span>
          )}
        </div>

        {errorMsg && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
            {errorMsg}
          </div>
        )}

        {/* ANALYTICS SUMMARY */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700 m-0">
              Expired
            </h3>
            <p className="text-3xl font-extrabold text-[#0A1628] mt-2 m-0">
              {expired.length}
            </p>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-red-700 m-0">
              Due in 3 Days
            </h3>
            <p className="text-3xl font-extrabold text-[#0A1628] mt-2 m-0">
              {due3.length}
            </p>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-orange-700 m-0">
              Due in 7 Days
            </h3>
            <p className="text-3xl font-extrabold text-[#0A1628] mt-2 m-0">
              {due7.length}
            </p>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-2xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2563EB] m-0">
              Due in 30 Days
            </h3>
            <p className="text-3xl font-extrabold text-[#0A1628] mt-2 m-0">
              {due30.length}
            </p>
          </div>
        </div>

        {/* EXPIRED SECTION */}
        <div className="bg-white shadow-2xs rounded-3xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => setOpenExpired(!openExpired)}
            className="w-full flex justify-between items-center px-6 py-4 text-left font-bold text-sm text-[#0A1628] bg-slate-50/70 hover:bg-slate-100/70 transition"
          >
            <span className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                Expired ({expired.length})
              </span>
            </span>
            <span className="text-xs text-slate-500">
              {openExpired ? "▲" : "▼"}
            </span>
          </button>

          {openExpired && (
            <div className="p-5 space-y-4 border-t border-slate-200">
              {renderTable(expired)}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => bulkNotify(expired)}
                  className="px-5 py-2.5 bg-[#0A1628] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-slate-800 transition disabled:opacity-50"
                >
                  Send Bulk Reminders (Expired)
                </button>

                <button
                  type="button"
                  onClick={() => exportCSV(expired)}
                  className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full shadow-2xs hover:bg-slate-100 transition"
                >
                  Export CSV (Expired)
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 3 DAYS */}
        <div className="bg-white shadow-2xs rounded-3xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => setOpen3(!open3)}
            className="w-full flex justify-between items-center px-6 py-4 text-left font-bold text-sm text-[#0A1628] bg-slate-50/70 hover:bg-slate-100/70 transition"
          >
            <span className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                Due in 3 Days ({due3.length})
              </span>
            </span>
            <span className="text-xs text-slate-500">
              {open3 ? "▲" : "▼"}
            </span>
          </button>

          {open3 && (
            <div className="p-5 space-y-4 border-t border-slate-200">
              {renderTable(due3)}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => bulkNotify(due3)}
                  className="px-5 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-blue-700 transition disabled:opacity-50"
                >
                  Send Bulk Reminders
                </button>

                <button
                  type="button"
                  onClick={() => exportCSV(due3)}
                  className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full shadow-2xs hover:bg-slate-100 transition"
                >
                  Export CSV
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 7 DAYS */}
        <div className="bg-white shadow-2xs rounded-3xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => setOpen7(!open7)}
            className="w-full flex justify-between items-center px-6 py-4 text-left font-bold text-sm text-[#0A1628] bg-slate-50/70 hover:bg-slate-100/70 transition"
          >
            <span className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200">
                Due in 7 Days ({due7.length})
              </span>
            </span>
            <span className="text-xs text-slate-500">
              {open7 ? "▲" : "▼"}
            </span>
          </button>

          {open7 && (
            <div className="p-5 space-y-4 border-t border-slate-200">
              {renderTable(due7)}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => bulkNotify(due7)}
                  className="px-5 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-blue-700 transition disabled:opacity-50"
                >
                  Send Bulk Reminders
                </button>

                <button
                  type="button"
                  onClick={() => exportCSV(due7)}
                  className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full shadow-2xs hover:bg-slate-100 transition"
                >
                  Export CSV
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 30 DAYS */}
        <div className="bg-white shadow-2xs rounded-3xl border border-slate-200 overflow-hidden">
          <button
            type="button"
            onClick={() => setOpen30(!open30)}
            className="w-full flex justify-between items-center px-6 py-4 text-left font-bold text-sm text-[#0A1628] bg-slate-50/70 hover:bg-slate-100/70 transition"
          >
            <span className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">
                Due in 30 Days ({due30.length})
              </span>
            </span>
            <span className="text-xs text-slate-500">
              {open30 ? "▲" : "▼"}
            </span>
          </button>

          {open30 && (
            <div className="p-5 space-y-4 border-t border-slate-200">
              {renderTable(due30)}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => bulkNotify(due30)}
                  className="px-5 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-blue-700 transition disabled:opacity-50"
                >
                  Send Bulk Reminders
                </button>

                <button
                  type="button"
                  onClick={() => exportCSV(due30)}
                  className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full shadow-2xs hover:bg-slate-100 transition"
                >
                  Export CSV
                </button>
              </div>
            </div>
          )}
        </div>

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className={`px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full transition ${
                page === 1
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:bg-slate-100"
              }`}
            >
              Previous
            </button>

            <div className="flex flex-wrap gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  type="button"
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3.5 py-1.5 border text-xs font-bold rounded-full transition ${
                    p === page
                      ? "bg-[#0A1628] text-white border-[#0A1628]"
                      : "bg-white text-[#0A1628] border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className={`px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full transition ${
                page === totalPages
                  ? "opacity-40 cursor-not-allowed"
                  : "hover:bg-slate-100"
              }`}
            >
              Next
            </button>
          </div>
        )}

        {/* SUCCESS TOAST */}
        <Toast
          message={toastMessage}
          show={showToast}
          onClose={() => setShowToast(false)}
        />
      </div>
    </div>
  );
}