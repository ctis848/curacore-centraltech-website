"use client";

import React, { Fragment, useCallback, useEffect, useMemo, useState } from "react";

export type LicenseConsoleMode = "requests" | "transfers";

export type LicenseAdminRecord = {
  id: string;
  productName: string | null;
  requestKey: string | null;
  licenseKey: string | null;
  status: string;
  notes: string | null;
  requestedAt: string | null;
  processedAt: string | null;
  processedBy: string | null;
  userEmail: string | null;
  companyName: string | null;
};

type SortField = "requestedAt" | "companyName" | "productName" | "status";
type StatusFilter = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

interface LicenseAdministrationConsoleProps {
  mode: LicenseConsoleMode;
}

function toLocalDateKey(iso: string | null): string {
  if (!iso) return "unknown";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "unknown";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDateKey(key: string): string {
  if (key === "unknown") return "Unknown Date";
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, (month || 1) - 1, day || 1).toLocaleDateString();
}

function normalizeStatus(status: unknown): string {
  const value = String(status ?? "PENDING").trim().toUpperCase();
  if (value === "APPROVED" || value === "PENDING" || value === "REJECTED") {
    return value;
  }
  return value || "PENDING";
}

function getStatusBadgeClasses(status: string): string {
  switch (normalizeStatus(status)) {
    case "APPROVED":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "PENDING":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "REJECTED":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export default function LicenseAdministrationConsole({
  mode,
}: LicenseAdministrationConsoleProps) {
  const isTransfers = mode === "transfers";
  const listEndpoint = isTransfers
    ? "/api/admin/license-transfers"
    : "/api/admin/license-requests";

  const [records, setRecords] = useState<LicenseAdminRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [companyFilter, setCompanyFilter] = useState<string>("ALL");

  const [sortField, setSortField] = useState<SortField>("requestedAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const [companyOpen, setCompanyOpen] = useState<Record<string, boolean>>({});
  const [dateOpen, setDateOpen] = useState<Record<string, boolean>>({});
  const [inlineKeys, setInlineKeys] = useState<Record<string, string>>({});

  const [selected, setSelected] = useState<LicenseAdminRecord | null>(null);
  const [modalLicenseKey, setModalLicenseKey] = useState("");
  const [modalNotes, setModalNotes] = useState("");

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch(listEndpoint, {
        cache: "no-store",
        credentials: "include",
      });

      const payload = await res.json().catch(() => null);

      if (!res.ok) {
        setFeedback({
          type: "error",
          text:
            payload?.error ||
            payload?.message ||
            `Failed to load ${isTransfers ? "license transfers" : "license requests"}.`,
        });
        setRecords([]);
        return;
      }

      const rawRows = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : [];

      const normalized: LicenseAdminRecord[] = rawRows.map((row: any) => ({
        id: String(row.id),
        productName: row.productName ?? row.product_name ?? null,
        requestKey: row.requestKey ?? row.request_key ?? null,
        licenseKey: row.licenseKey ?? row.license_key ?? null,
        status: normalizeStatus(row.status),
        notes: row.notes ?? null,
        requestedAt: row.requestedAt ?? row.requested_at ?? row.sentAt ?? null,
        processedAt: row.processedAt ?? row.processed_at ?? null,
        processedBy: row.processedBy ?? row.processed_by ?? null,
        userEmail: row.userEmail ?? row.email ?? null,
        companyName:
          row.companyName ?? row.companyname ?? row.company_name ?? null,
      }));

      setRecords(normalized);
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while loading records. Please try again.",
      });
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [isTransfers, listEndpoint]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const companies = useMemo(() => {
    const unique = new Set<string>();
    for (const row of records) {
      unique.add(row.companyName || "Unknown Company");
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [records]);

  const stats = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let rejected = 0;
    for (const row of records) {
      const s = normalizeStatus(row.status);
      if (s === "PENDING") pending += 1;
      else if (s === "APPROVED") approved += 1;
      else if (s === "REJECTED") rejected += 1;
    }
    return { total: records.length, pending, approved, rejected };
  }, [records]);

  const processed = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = records.filter((row) => {
      const company = row.companyName || "Unknown Company";
      const matchesSearch =
        !query ||
        (row.productName ?? "").toLowerCase().includes(query) ||
        (row.userEmail ?? "").toLowerCase().includes(query) ||
        company.toLowerCase().includes(query) ||
        (row.requestKey ?? "").toLowerCase().includes(query) ||
        (row.licenseKey ?? "").toLowerCase().includes(query) ||
        row.status.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "ALL" || normalizeStatus(row.status) === statusFilter;

      const matchesCompany =
        companyFilter === "ALL" || company === companyFilter;

      return matchesSearch && matchesStatus && matchesCompany;
    });

    return [...filtered].sort((a, b) => {
      if (sortField === "requestedAt") {
        const timeA = a.requestedAt ? new Date(a.requestedAt).getTime() : 0;
        const timeB = b.requestedAt ? new Date(b.requestedAt).getTime() : 0;
        return sortDirection === "asc" ? timeA - timeB : timeB - timeA;
      }

      const valA = String(a[sortField] ?? "").toLowerCase();
      const valB = String(b[sortField] ?? "").toLowerCase();
      if (valA < valB) return sortDirection === "asc" ? -1 : 1;
      if (valA > valB) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }, [records, search, statusFilter, companyFilter, sortField, sortDirection]);

  const groupedByCompany = useMemo(() => {
    const groups: Record<string, LicenseAdminRecord[]> = {};
    for (const row of processed) {
      const company = row.companyName || "Unknown Company";
      if (!groups[company]) groups[company] = [];
      groups[company].push(row);
    }
    return groups;
  }, [processed]);

  async function copyKey(value: string | null) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setFeedback({ type: "success", text: "Key copied to clipboard." });
    } catch {
      setFeedback({
        type: "error",
        text: "Unable to copy automatically. Select and copy the key manually.",
      });
    }
  }

  function exportExcelCsv() {
    if (!processed.length) return;

    const headers = [
      "ID",
      "Company",
      "Email",
      "Product",
      "Request Key",
      "License Key",
      "Status",
      "Requested At",
      "Processed At",
      "Notes",
    ];

    const rows = processed.map((row) =>
      [
        row.id,
        row.companyName ?? "",
        row.userEmail ?? "",
        row.productName ?? "",
        row.requestKey ?? "",
        row.licenseKey ?? "",
        row.status,
        row.requestedAt ?? "",
        row.processedAt ?? "",
        row.notes ?? "",
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(",")
    );

    const csv = `\uFEFF${[headers.join(","), ...rows].join("\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `centralcore-${mode}-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function openReviewModal(row: LicenseAdminRecord) {
    setFeedback(null);
    setSelected(row);
    setModalLicenseKey(row.licenseKey ?? "");
    setModalNotes(row.notes ?? "");
  }

  async function approveRecord(
    target: LicenseAdminRecord,
    licenseKey: string,
    notes: string
  ) {
    const trimmedKey = licenseKey.trim();
    if (!trimmedKey) {
      setFeedback({
        type: "error",
        text: "Please paste a valid license key before approving.",
      });
      return;
    }

    setSubmittingId(target.id);
    setFeedback(null);

    try {
      const actionUrl = isTransfers
        ? "/api/admin/licenses/approve-transfer"
        : "/api/admin/license-requests";
      const payload = isTransfers
        ? {
            requestId: target.id,
            newLicenseKey: trimmedKey,
            notes: notes.trim(),
          }
        : {
            id: target.id,
            licenseKey: trimmedKey,
            notes: notes.trim(),
          };

      const res = await fetch(actionUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || json?.success === false) {
        setFeedback({
          type: "error",
          text:
            json?.error ||
            json?.message ||
            "Unable to save and approve this license.",
        });
        return;
      }

      const processedAt = new Date().toISOString();
      setRecords((prev) =>
        prev.map((row) =>
          row.id === target.id
            ? {
                ...row,
                licenseKey: trimmedKey,
                notes: notes.trim() || row.notes,
                status: "APPROVED",
                processedAt,
              }
            : row
        )
      );

      setInlineKeys((prev) => ({ ...prev, [target.id]: "" }));
      setSelected(null);
      setModalLicenseKey("");
      setModalNotes("");
      setFeedback({
        type: "success",
        text: isTransfers
          ? "License transfer approved and replacement key recorded."
          : "License request approved and key assigned.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while approving license.",
      });
    } finally {
      setSubmittingId(null);
    }
  }

  async function rejectRecord(target: LicenseAdminRecord, notes: string) {
    setSubmittingId(target.id);
    setFeedback(null);

    try {
      const actionUrl = isTransfers
        ? "/api/admin/licenses/reject-transfer"
        : `/api/admin/license-requests/${target.id}/reject`;
      const payload = isTransfers
        ? { requestId: target.id, notes: notes.trim() }
        : { notes: notes.trim() };

      const res = await fetch(actionUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => null);
      if (!res.ok || json?.success === false) {
        setFeedback({
          type: "error",
          text: json?.error || json?.message || "Unable to reject request.",
        });
        return;
      }

      const processedAt = new Date().toISOString();
      setRecords((prev) =>
        prev.map((row) =>
          row.id === target.id
            ? {
                ...row,
                notes: notes.trim() || row.notes,
                status: "REJECTED",
                processedAt,
              }
            : row
        )
      );

      setSelected(null);
      setModalNotes("");
      setFeedback({
        type: "success",
        text: "Request marked as rejected.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while rejecting request.",
      });
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Administration
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              {isTransfers ? "License " : "License "}
              <span className="text-[#2563EB]">
                {isTransfers ? "Transfers" : "Requests"}
              </span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              {isTransfers
                ? "Audit workstation transfer requests, issue replacement license keys, and record rejection notes."
                : "Fulfill activation requests inline or in review mode, copy request keys, and export audit reports."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB]">
              <span>Matching:</span>
              <span>{processed.length}</span>
            </div>
            <button
              type="button"
              onClick={loadRecords}
              className="px-4 py-2 rounded-full bg-white border border-slate-300 text-[#0A1628] text-xs font-bold hover:bg-slate-100 transition cursor-pointer"
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={exportExcelCsv}
              disabled={!processed.length}
              className="px-4 py-2 rounded-full bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 transition disabled:opacity-40 cursor-pointer"
            >
              Export Excel
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={!processed.length}
              className="px-4 py-2 rounded-full bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition disabled:opacity-40 cursor-pointer"
            >
              Export PDF
            </button>
          </div>
        </div>

        {/* SUMMARY METRICS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Total Records
            </p>
            <p className="text-3xl font-extrabold text-[#0A1628] mt-2 m-0">
              {loading ? "…" : stats.total}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700 m-0">
              Pending
            </p>
            <p className="text-3xl font-extrabold text-amber-700 mt-2 m-0">
              {loading ? "…" : stats.pending}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 m-0">
              Approved
            </p>
            <p className="text-3xl font-extrabold text-emerald-700 mt-2 m-0">
              {loading ? "…" : stats.approved}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
            <p className="text-xs font-bold uppercase tracking-wider text-red-700 m-0">
              Rejected
            </p>
            <p className="text-3xl font-extrabold text-red-700 mt-2 m-0">
              {loading ? "…" : stats.rejected}
            </p>
          </div>
        </div>

        {/* FILTERS */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="Search company, email, product, or key..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl flex-1 min-w-[220px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="ALL">All Companies</option>
            {companies.map((company) => (
              <option key={company} value={company}>
                {company}
              </option>
            ))}
          </select>

          <select
            value={sortField}
            onChange={(e) => setSortField(e.target.value as SortField)}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="requestedAt">Sort: Requested Date</option>
            <option value="companyName">Sort: Company</option>
            <option value="productName">Sort: Product</option>
            <option value="status">Sort: Status</option>
          </select>

          <button
            type="button"
            onClick={() =>
              setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"))
            }
            className="px-4 py-2.5 text-xs font-bold border border-slate-300 bg-slate-50 text-[#0A1628] rounded-full hover:bg-slate-100 transition cursor-pointer"
          >
            {sortDirection === "asc" ? "Ascending ↑" : "Descending ↓"}
          </button>
        </div>

        {/* FEEDBACK BANNER */}
        {feedback && (
          <div
            className={`p-4 rounded-2xl border text-sm font-semibold ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* TABLE */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading {isTransfers ? "license transfers" : "license requests"}…
          </div>
        ) : processed.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500 shadow-2xs">
            No {isTransfers ? "license transfers" : "license requests"} match
            your current filters.
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-2xl shadow-2xs border border-slate-200">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th className="px-4 py-3.5 font-bold">Product</th>
                  <th className="px-4 py-3.5 font-bold">User Email</th>
                  <th className="px-4 py-3.5 font-bold">Keys</th>
                  <th className="px-4 py-3.5 font-bold">Status</th>
                  <th className="px-4 py-3.5 font-bold">Requested / Sent</th>
                  <th className="px-4 py-3.5 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {Object.entries(groupedByCompany).map(([company, companyRows]) => {
                  const isCompanyExpanded = companyOpen[company] ?? true;

                  const byDate: Record<string, LicenseAdminRecord[]> = {};
                  for (const row of companyRows) {
                    const dateKey = toLocalDateKey(row.requestedAt);
                    if (!byDate[dateKey]) byDate[dateKey] = [];
                    byDate[dateKey].push(row);
                  }

                  return (
                    <Fragment key={`company-${company}`}>
                      <tr
                        className="bg-slate-100/90 hover:bg-slate-200/70 cursor-pointer transition"
                        onClick={() =>
                          setCompanyOpen((prev) => ({
                            ...prev,
                            [company]: !isCompanyExpanded,
                          }))
                        }
                      >
                        <td
                          colSpan={6}
                          className="px-4 py-2.5 font-bold text-[#0A1628] text-xs uppercase tracking-wider"
                        >
                          {company}{" "}
                          <span className="text-[#2563EB] ml-1">
                            ({companyRows.length})
                          </span>
                          <span className="float-right">
                            {isCompanyExpanded ? "▼" : "▶"}
                          </span>
                        </td>
                      </tr>

                      {isCompanyExpanded &&
                        Object.entries(byDate).map(([dateKey, dateRows]) => {
                          const groupKey = `${company}-${dateKey}`;
                          const isDateExpanded = dateOpen[groupKey] ?? true;

                          return (
                            <Fragment key={`date-${groupKey}`}>
                              <tr
                                className="bg-blue-50/60 hover:bg-blue-50 cursor-pointer transition"
                                onClick={() =>
                                  setDateOpen((prev) => ({
                                    ...prev,
                                    [groupKey]: !isDateExpanded,
                                  }))
                                }
                              >
                                <td
                                  colSpan={6}
                                  className="px-6 py-2 font-semibold text-xs text-[#2563EB]"
                                >
                                  {formatDateKey(dateKey)} ({dateRows.length})
                                  <span className="float-right">
                                    {isDateExpanded ? "▼" : "▶"}
                                  </span>
                                </td>
                              </tr>

                              {isDateExpanded &&
                                dateRows.map((row) => {
                                  const isBusy = submittingId === row.id;

                                  return (
                                    <tr
                                      key={row.id}
                                      className="hover:bg-slate-50/80 transition align-top"
                                    >
                                      <td className="px-4 py-3.5 font-semibold text-[#0A1628]">
                                        {row.productName ?? "—"}
                                      </td>

                                      <td className="px-4 py-3.5 text-slate-700 break-all">
                                        {row.userEmail ?? "—"}
                                      </td>

                                      <td className="px-4 py-3.5 space-y-1.5 min-w-[220px]">
                                        {row.requestKey && (
                                          <div className="flex items-center gap-2">
                                            <span className="font-mono text-xs text-slate-700 truncate max-w-[175px]">
                                              Req: {row.requestKey}
                                            </span>
                                            <button
                                              type="button"
                                              onClick={() => copyKey(row.requestKey)}
                                              className="text-[11px] font-bold text-[#2563EB] hover:underline cursor-pointer"
                                            >
                                              Copy
                                            </button>
                                          </div>
                                        )}
                                        <div className="font-mono text-xs text-emerald-700 truncate max-w-[220px]">
                                          Lic: {row.licenseKey || "—"}
                                        </div>
                                      </td>

                                      <td className="px-4 py-3.5 whitespace-nowrap">
                                        <span
                                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClasses(
                                            row.status
                                          )}`}
                                        >
                                          {row.status}
                                        </span>
                                      </td>

                                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap text-xs space-y-0.5">
                                        <div>
                                          {row.requestedAt
                                            ? new Date(
                                                row.requestedAt
                                              ).toLocaleString()
                                            : "—"}
                                        </div>
                                        {row.processedAt && (
                                          <div className="text-emerald-700 font-medium">
                                            Sent:{" "}
                                            {new Date(
                                              row.processedAt
                                            ).toLocaleString()}
                                          </div>
                                        )}
                                      </td>

                                      <td className="px-4 py-3.5 min-w-[230px]">
                                        <div className="flex flex-col gap-2">
                                          {!isTransfers &&
                                            row.status === "PENDING" && (
                                              <div className="flex gap-1.5">
                                                <input
                                                  type="text"
                                                  value={inlineKeys[row.id] ?? ""}
                                                  onChange={(e) =>
                                                    setInlineKeys((prev) => ({
                                                      ...prev,
                                                      [row.id]: e.target.value,
                                                    }))
                                                  }
                                                  placeholder="Paste license key..."
                                                  className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg font-mono flex-1 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                                />
                                                <button
                                                  type="button"
                                                  disabled={isBusy}
                                                  onClick={() =>
                                                    approveRecord(
                                                      row,
                                                      inlineKeys[row.id] ?? "",
                                                      row.notes ?? ""
                                                    )
                                                  }
                                                  className="px-3 py-1.5 rounded-full bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                                                >
                                                  {isBusy ? "Saving…" : "Save"}
                                                </button>
                                              </div>
                                            )}

                                          <div className="flex items-center gap-2">
                                            <button
                                              type="button"
                                              onClick={() => openReviewModal(row)}
                                              className="px-3.5 py-1.5 bg-[#0A1628] text-white text-xs font-bold rounded-full hover:bg-slate-800 transition cursor-pointer"
                                            >
                                              Review
                                            </button>

                                            {row.status !== "REJECTED" && (
                                              <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() =>
                                                  rejectRecord(
                                                    row,
                                                    row.notes ?? ""
                                                  )
                                                }
                                                className="px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 text-xs font-bold rounded-full hover:bg-red-100 transition disabled:opacity-50 cursor-pointer"
                                              >
                                                Reject
                                              </button>
                                            )}
                                          </div>
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                            </Fragment>
                          );
                        })}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* REVIEW MODAL */}
        {selected && (
          <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-2xl w-full space-y-5 border border-slate-200 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                  {isTransfers ? "Transfer Review" : "Request Review"}
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadgeClasses(
                    selected.status
                  )}`}
                >
                  {selected.status}
                </span>
              </div>

              <div className="space-y-2 text-sm text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p className="m-0">
                  <strong className="text-[#0A1628]">Company:</strong>{" "}
                  {selected.companyName ?? "—"}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">User Email:</strong>{" "}
                  {selected.userEmail ?? "—"}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Product:</strong>{" "}
                  {selected.productName ?? "—"}
                </p>
                <p className="m-0 break-all">
                  <strong className="text-[#0A1628]">Current License Key:</strong>{" "}
                  <span className="font-mono">{selected.licenseKey ?? "—"}</span>
                </p>
                <p className="m-0 break-all">
                  <strong className="text-[#0A1628]">Request Key:</strong>{" "}
                  <span className="font-mono">{selected.requestKey ?? "—"}</span>
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Requested At:</strong>{" "}
                  {selected.requestedAt
                    ? new Date(selected.requestedAt).toLocaleString()
                    : "—"}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  {isTransfers
                    ? "New License Key (Replacement)"
                    : "Assigned License Key"}
                </label>
                <textarea
                  rows={3}
                  value={modalLicenseKey}
                  onChange={(e) => setModalLicenseKey(e.target.value)}
                  placeholder="Paste license key here..."
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl font-mono text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Admin Notes
                </label>
                <textarea
                  rows={3}
                  value={modalNotes}
                  onChange={(e) => setModalNotes(e.target.value)}
                  placeholder="Optional audit note for this decision..."
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="flex flex-wrap justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-5 py-2.5 border border-slate-300 bg-white text-[#0A1628] text-xs font-bold rounded-full hover:bg-slate-100 transition cursor-pointer"
                >
                  Close
                </button>

                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={submittingId === selected.id}
                    onClick={() => rejectRecord(selected, modalNotes)}
                    className="px-5 py-2.5 bg-red-600 text-white text-xs font-bold rounded-full hover:bg-red-700 transition disabled:opacity-50 cursor-pointer"
                  >
                    {submittingId === selected.id ? "Working…" : "Reject"}
                  </button>
                  <button
                    type="button"
                    disabled={submittingId === selected.id}
                    onClick={() =>
                      approveRecord(selected, modalLicenseKey, modalNotes)
                    }
                    className="px-5 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-full hover:bg-blue-700 transition disabled:opacity-50 cursor-pointer"
                  >
                    {submittingId === selected.id
                      ? "Working…"
                      : "Approve & Save"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}