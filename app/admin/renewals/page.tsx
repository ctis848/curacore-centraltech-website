"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Toast from "@/components/Toast";

interface CompanyRow {
  id: string;
  name: string;
  annual_price: number;
  currency?: string | null;
  renewal_date: string | null;
  license_count: number;
  created_at: string;
}

type PaymentMethod = "manual" | "paystack" | "flutterwave" | "stripe";

function formatMoney(amount: number, currency?: string | null): string {
  const code = String(currency || "NGN").toUpperCase();
  const symbol = code === "USD" ? "$" : "₦";
  return `${symbol}${Number(amount || 0).toLocaleString()}`;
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
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  // Paid confirmation modal state
  const [paidTarget, setPaidTarget] = useState<CompanyRow | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("manual");
  const [yearsToExtend, setYearsToExtend] = useState<number>(1);

  const showSuccess = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  useEffect(() => {
    const t = setTimeout(
      () => setDebouncedSearch(search.trim().toLowerCase()),
      300
    );
    return () => clearTimeout(t);
  }, [search]);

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
      "Currency",
      "Renewal Date",
      "License Count",
      "Renewal State",
    ];

    const csvRows = rows.map((c) => [
      c.name,
      c.annual_price,
      c.currency || "NGN",
      c.renewal_date || "Unknown",
      c.license_count,
      renewalState(c.renewal_date),
    ]);

    const csvContent = [headers, ...csvRows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `renewals-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const loadCompanies = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);

    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });

      if (debouncedSearch) params.set("search", debouncedSearch);

      const res = await fetch(`/api/admin/renewals?${params.toString()}`, {
        cache: "no-store",
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        setErrorMsg(json.message || "Failed to load renewals.");
        setLoading(false);
        return;
      }

      setCompanies(json.data || []);
      setTotalCount(json.total || 0);
    } catch {
      setErrorMsg("Network error loading renewals.");
    }

    setLoading(false);
  }, [page, debouncedSearch]);

  useEffect(() => {
    loadCompanies();
  }, [loadCompanies]);

  const sendReminder = async (id: string) => {
    try {
      setSending(true);
      setBusyRowId(id);

      const res = await fetch("/api/admin/renewals/notify-company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });

      const json = await res.json();
      showSuccess(json.message || "Reminder sent successfully");
    } finally {
      setSending(false);
      setBusyRowId(null);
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

  // Clear expired status back to normal (extends renewal without logging income)
  const handleClearExpired = async (company: CompanyRow) => {
    try {
      setBusyRowId(company.id);
      setErrorMsg(null);

      const res = await fetch("/api/admin/renewals/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId: company.id,
          action: "clear",
          years: 1,
          currency: company.currency || "NGN",
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || "Failed to clear expired status.");
        return;
      }

      setCompanies((prev) =>
        prev.map((row) =>
          row.id === company.id
            ? { ...row, renewal_date: json.renewalDate }
            : row
        )
      );
      showSuccess(
        json.message || `${company.name} cleared from expired list.`
      );
    } catch {
      setErrorMsg("Network error clearing expired company.");
    } finally {
      setBusyRowId(null);
    }
  };

  // Confirm Paid -> extends renewal + logs EMR financial income + reactivates annual licenses
  const handleConfirmPaid = async () => {
    if (!paidTarget) return;
    const target = paidTarget;

    try {
      setBusyRowId(target.id);
      setErrorMsg(null);

      const res = await fetch("/api/admin/renewals/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companyId: target.id,
          action: "paid",
          years: yearsToExtend,
          provider: paymentMethod,
          currency: target.currency || "NGN",
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json.message || "Failed to mark renewal as paid.");
        return;
      }

      setCompanies((prev) =>
        prev.map((row) =>
          row.id === target.id
            ? { ...row, renewal_date: json.renewalDate }
            : row
        )
      );
      setPaidTarget(null);

      const licenseNote =
        typeof json.licensesUpdated === "number"
          ? ` (${json.licensesUpdated} annual license${json.licensesUpdated === 1 ? "" : "s"} active)`
          : "";
      showSuccess(
        (json.message ||
          `${target.name} marked as Paid and logged to financial income.`) +
          licenseNote
      );
    } catch {
      setErrorMsg("Network error recording renewal payment.");
    } finally {
      setBusyRowId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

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
                  rows.length > 0 && rows.every((x) => selected.includes(x.id))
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
              const isBusy = busyRowId === c.id;

              let badgeClass =
                "bg-slate-100 text-slate-700 border border-slate-200";
              if (state === "Expired") {
                badgeClass = "bg-rose-50 text-rose-700 border border-rose-200";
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
                    {formatMoney(c.annual_price, c.currency)}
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
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={sending || isBusy}
                        onClick={() => sendReminder(c.id)}
                        className="px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 hover:bg-blue-100 font-bold text-xs transition disabled:opacity-50"
                      >
                        Remind
                      </button>

                      {state === "Expired" && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleClearExpired(c)}
                          className="px-3 py-1 rounded-full bg-slate-100 text-[#0A1628] border border-slate-300 hover:bg-slate-200 font-bold text-xs transition disabled:opacity-50"
                        >
                          {isBusy ? "Clearing…" : "Clear"}
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setPaymentMethod("manual");
                          setYearsToExtend(1);
                          setPaidTarget(c);
                        }}
                        className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-bold text-xs transition disabled:opacity-50"
                      >
                        Paid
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
              Monitor expired renewals, clear expired flags back to normal, or mark renewals paid to record income and unlock annual EMR licenses.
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
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
              Expired ({expired.length})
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

        {/* 3 / 7 / 30 DAY BUCKETS */}
        {[
          {
            label: "Due in 3 Days",
            rows: due3,
            open: open3,
            setOpen: setOpen3,
            badge: "bg-red-50 text-red-700 border-red-200",
          },
          {
            label: "Due in 7 Days",
            rows: due7,
            open: open7,
            setOpen: setOpen7,
            badge: "bg-orange-50 text-orange-700 border-orange-200",
          },
          {
            label: "Due in 30 Days",
            rows: due30,
            open: open30,
            setOpen: setOpen30,
            badge: "bg-amber-50 text-amber-800 border-amber-200",
          },
        ].map((bucket) => (
          <div
            key={bucket.label}
            className="bg-white shadow-2xs rounded-3xl border border-slate-200 overflow-hidden"
          >
            <button
              type="button"
              onClick={() => bucket.setOpen(!bucket.open)}
              className="w-full flex justify-between items-center px-6 py-4 text-left font-bold text-sm text-[#0A1628] bg-slate-50/70 hover:bg-slate-100/70 transition"
            >
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${bucket.badge}`}
              >
                {bucket.label} ({bucket.rows.length})
              </span>
              <span className="text-xs text-slate-500">
                {bucket.open ? "▲" : "▼"}
              </span>
            </button>

            {bucket.open && (
              <div className="p-5 space-y-4 border-t border-slate-200">
                {renderTable(bucket.rows)}
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => bulkNotify(bucket.rows)}
                    className="px-5 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-blue-700 transition disabled:opacity-50"
                  >
                    Send Bulk Reminders
                  </button>
                  <button
                    type="button"
                    onClick={() => exportCSV(bucket.rows)}
                    className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full shadow-2xs hover:bg-slate-100 transition"
                  >
                    Export CSV
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}

        {/* PAGINATION */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center pt-2">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-xs font-bold text-slate-600">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}

        {/* PAID CONFIRMATION MODAL */}
        {paidTarget && (
          <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 space-y-4">
              <h2 className="text-lg font-extrabold m-0">
                Record Renewal as Paid
              </h2>
              <p className="text-sm text-slate-600 m-0">
                Acknowledge{" "}
                <strong className="text-[#0A1628]">{paidTarget.name}</strong> (
                {formatMoney(paidTarget.annual_price, paidTarget.currency)}) as
                paid, post it to EMR Financial Income, and reactivate annual
                licenses.
              </p>

              <div className="space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Payment Channel
                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as PaymentMethod)
                    }
                    className="mt-1 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-[#0A1628]"
                  >
                    <option value="manual">Manual / Bank Transfer</option>
                    <option value="paystack">Paystack</option>
                    <option value="flutterwave">Flutterwave</option>
                    <option value="stripe">Stripe</option>
                  </select>
                </label>

                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Extend Renewal By
                  <select
                    value={yearsToExtend}
                    onChange={(e) => setYearsToExtend(Number(e.target.value))}
                    className="mt-1 w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white text-[#0A1628]"
                  >
                    <option value={1}>1 Year</option>
                    <option value={2}>2 Years</option>
                  </select>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPaidTarget(null)}
                  className="px-4 py-2 rounded-full border border-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busyRowId === paidTarget.id}
                  onClick={handleConfirmPaid}
                  className="px-5 py-2 rounded-full bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-50"
                >
                  {busyRowId === paidTarget.id
                    ? "Recording…"
                    : "Confirm Paid & Log Income"}
                </button>
              </div>
            </div>
          </div>
        )}

        <Toast
          message={toastMessage}
          show={showToast}
          onClose={() => setShowToast(false)}
        />
      </div>
    </div>
  );
}