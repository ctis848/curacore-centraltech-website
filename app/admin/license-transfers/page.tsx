"use client";

import React, { Fragment, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

type LicenseRequest = {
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

type SortableField = keyof LicenseRequest;
type StatusFilter = "ALL" | "PENDING" | "APPROVED" | "REJECTED";

export default function AdminLicenseTransfersPage() {
  const supabase = supabaseBrowser();

  const [requests, setRequests] = useState<LicenseRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<LicenseRequest | null>(null);
  const [newLicenseKey, setNewLicenseKey] = useState("");
  const [adminNotes, setAdminNotes] = useState("");

  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const [sortField, setSortField] = useState<SortableField>("requestedAt");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [companyOpen, setCompanyOpen] = useState<Record<string, boolean>>({});
  const [dateOpen, setDateOpen] = useState<Record<string, boolean>>({});

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    setLoading(true);

    const { data, error } = await supabase
      .from("LicenseRequest")
      .select("*")
      .order("requestedAt", { ascending: false });

    if (!error && data) {
      setRequests(data as LicenseRequest[]);
    }

    setLoading(false);
  }

  function sortRequests(data: LicenseRequest[]) {
    return [...data].sort((a, b) => {
      const A = a[sortField] ?? "";
      const B = b[sortField] ?? "";

      if (A < B) return sortDirection === "asc" ? -1 : 1;
      if (A > B) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });
  }

  function filterRequests(data: LicenseRequest[]) {
    return data.filter((req) => {
      const term = search.toLowerCase();

      const matchesSearch =
        (req.productName ?? "").toLowerCase().includes(term) ||
        (req.userEmail ?? "").toLowerCase().includes(term) ||
        (req.companyName ?? "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "ALL" ? true : req.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }

  function groupByCompany(data: LicenseRequest[]) {
    const groups: Record<string, LicenseRequest[]> = {};

    data.forEach((item) => {
      const company = item.companyName || "Unknown Company";
      if (!groups[company]) groups[company] = [];
      groups[company].push(item);
    });

    return groups;
  }

  function groupByDate(items: LicenseRequest[]) {
    const groups: Record<string, LicenseRequest[]> = {};

    items.forEach((item) => {
      const date = item.requestedAt
        ? new Date(item.requestedAt).toISOString().split("T")[0]
        : "Unknown Date";

      if (!groups[date]) groups[date] = [];
      groups[date].push(item);
    });

    return groups;
  }

  async function approveRequest() {
    if (!selected) return;

    setMsg("");
    setError("");

    if (!newLicenseKey.trim()) {
      setError("New license key is required.");
      return;
    }

    const res = await fetch("/api/admin/licenses/approve-transfer", {
      method: "POST",
      body: JSON.stringify({
        requestId: selected.id,
        newLicenseKey: newLicenseKey.trim(),
        notes: adminNotes.trim(),
      }),
    });

    const json = await res.json();

    if (!json.success) {
      setError(json.message || "Unable to approve request.");
      return;
    }

    setMsg("License approved and updated successfully.");
    setSelected(null);
    setNewLicenseKey("");
    setAdminNotes("");
    loadRequests();
  }

  async function rejectRequest() {
    if (!selected) return;

    setMsg("");
    setError("");

    const res = await fetch("/api/admin/licenses/reject-transfer", {
      method: "POST",
      body: JSON.stringify({
        requestId: selected.id,
        notes: adminNotes.trim(),
      }),
    });

    const json = await res.json();

    if (!json.success) {
      setError(json.message || "Unable to reject request.");
      return;
    }

    setMsg("Request rejected successfully.");
    setSelected(null);
    setAdminNotes("");
    loadRequests();
  }

  const processed = sortRequests(filterRequests(requests));

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* PAGE HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Administration
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Admin —{" "}
              <span className="text-[#2563EB]">License Transfers</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Review workstation transfer requests, issue replacement license keys, or reject requests.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Requests:</span>
            <span>{processed.length}</span>
          </div>
        </div>

        {/* SEARCH + FILTERS */}
        <div className="flex flex-wrap gap-3.5 items-center bg-white p-4 sm:p-5 rounded-2xl shadow-2xs border border-slate-200">
          <input
            type="text"
            placeholder="Search by company, email, product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl w-72 max-w-full focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>

          <select
            value={sortField}
            onChange={(e) => setSortField(e.target.value as SortableField)}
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
              setSortDirection((d) => (d === "asc" ? "desc" : "asc"))
            }
            className="px-4 py-2.5 text-xs font-bold border border-slate-300 bg-slate-50 text-[#0A1628] rounded-full hover:bg-slate-100 transition"
          >
            {sortDirection === "asc" ? "Ascending ↑" : "Descending ↓"}
          </button>
        </div>

        {msg && (
          <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-sm font-semibold">
            {msg}
          </div>
        )}

        {error && !selected && (
          <div className="p-4 rounded-2xl bg-red-50 text-red-700 border border-red-200 text-sm font-semibold">
            {error}
          </div>
        )}

        {/* TABLE */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading transfer requests…
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-2xl shadow-2xs border border-slate-200">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th className="px-4 py-3.5 font-bold">Product</th>
                  <th className="px-4 py-3.5 font-bold">User Email</th>
                  <th className="px-4 py-3.5 font-bold">Status</th>
                  <th className="px-4 py-3.5 font-bold">Requested</th>
                  <th className="px-4 py-3.5 font-bold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {Object.entries(groupByCompany(processed)).map(
                  ([company, companyItems]) => (
                    <Fragment key={`company-${company}`}>
                      {/* COMPANY HEADER */}
                      <tr
                        className="bg-slate-100/90 hover:bg-slate-200/70 cursor-pointer transition"
                        onClick={() =>
                          setCompanyOpen((prev) => ({
                            ...prev,
                            [company]: !prev[company],
                          }))
                        }
                      >
                        <td
                          colSpan={5}
                          className="px-4 py-2.5 font-bold text-[#0A1628] text-xs uppercase tracking-wider"
                        >
                          {company}{" "}
                          <span className="text-[#2563EB] ml-1">
                            ({companyItems.length})
                          </span>{" "}
                          <span className="float-right">
                            {companyOpen[company] ? "▼" : "▶"}
                          </span>
                        </td>
                      </tr>

                      {/* COMPANY CONTENT */}
                      {companyOpen[company] &&
                        Object.entries(groupByDate(companyItems)).map(
                          ([date, dateItems]) => (
                            <Fragment key={`date-${company}-${date}`}>
                              {/* DATE HEADER */}
                              <tr
                                className="bg-blue-50/60 hover:bg-blue-50 cursor-pointer transition"
                                onClick={() =>
                                  setDateOpen((prev) => ({
                                    ...prev,
                                    [`${company}-${date}`]:
                                      !prev[`${company}-${date}`],
                                  }))
                                }
                              >
                                <td
                                  colSpan={5}
                                  className="px-6 py-2 font-semibold text-xs text-[#2563EB]"
                                >
                                  {date === "Unknown Date"
                                    ? "Unknown Date"
                                    : new Date(date).toLocaleDateString()}{" "}
                                  <span className="float-right">
                                    {dateOpen[`${company}-${date}`]
                                      ? "▼"
                                      : "▶"}
                                  </span>
                                </td>
                              </tr>

                              {/* DATE CONTENT */}
                              {dateOpen[`${company}-${date}`] &&
                                dateItems.map((req) => (
                                  <tr
                                    key={req.id}
                                    className="hover:bg-slate-50/80 transition"
                                  >
                                    <td className="px-4 py-3.5 font-semibold text-[#0A1628]">
                                      {req.productName ?? "—"}
                                    </td>
                                    <td className="px-4 py-3.5 text-slate-700">
                                      {req.userEmail ?? "—"}
                                    </td>

                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                      <span
                                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                                          req.status === "APPROVED"
                                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                            : req.status === "PENDING"
                                            ? "bg-amber-50 text-amber-800 border-amber-200"
                                            : "bg-red-50 text-red-700 border-red-200"
                                        }`}
                                      >
                                        {req.status}
                                      </span>
                                    </td>

                                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                                      {req.requestedAt
                                        ? new Date(
                                            req.requestedAt
                                          ).toLocaleString()
                                        : "—"}
                                    </td>

                                    <td className="px-4 py-3.5 whitespace-nowrap">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setError("");
                                          setMsg("");
                                          setSelected(req);
                                        }}
                                        className="px-4 py-1.5 bg-[#0A1628] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-slate-800 transition"
                                      >
                                        Review
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                            </Fragment>
                          )
                        )}
                    </Fragment>
                  )
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* DETAILS MODAL */}
        {selected && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-2xl w-full space-y-5 border border-slate-200">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                Transfer Action
              </div>
              <h2 className="text-2xl font-extrabold text-[#0A1628] m-0">
                Review Transfer Request
              </h2>

              <div className="space-y-2 text-sm text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p className="m-0">
                  <strong className="text-[#0A1628]">Product:</strong>{" "}
                  {selected.productName}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">User Email:</strong>{" "}
                  {selected.userEmail}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Company:</strong>{" "}
                  {selected.companyName}
                </p>
                <p className="m-0 break-all">
                  <strong className="text-[#0A1628]">Old License Key:</strong>{" "}
                  <span className="font-mono">{selected.licenseKey}</span>
                </p>
                <p className="m-0 break-all">
                  <strong className="text-[#0A1628]">New Request-Key:</strong>{" "}
                  <span className="font-mono">{selected.requestKey}</span>
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Status:</strong>{" "}
                  {selected.status}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Requested At:</strong>{" "}
                  {selected.requestedAt}
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  New License Key (paste from generator)
                </label>
                <textarea
                  className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB] font-mono"
                  rows={3}
                  value={newLicenseKey}
                  onChange={(e) => setNewLicenseKey(e.target.value)}
                  placeholder="Paste new license key here..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Admin Notes
                </label>
                <textarea
                  className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Add notes for this request..."
                />
              </div>

              {error && (
                <p className="text-red-700 text-sm font-semibold bg-red-50 p-3.5 rounded-xl border border-red-200 m-0">
                  {error}
                </p>
              )}

              {msg && (
                <p className="text-emerald-800 text-sm font-semibold bg-emerald-50 p-3.5 rounded-xl border border-emerald-200 m-0">
                  {msg}
                </p>
              )}

              <div className="flex flex-wrap justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-5 py-2.5 border border-slate-300 bg-white text-[#0A1628] text-xs font-bold rounded-full hover:bg-slate-100 transition"
                >
                  Close
                </button>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={rejectRequest}
                    className="px-5 py-2.5 bg-red-600 text-white text-xs font-bold rounded-full shadow-2xs hover:bg-red-700 transition"
                  >
                    Reject
                  </button>

                  <button
                    type="button"
                    onClick={approveRequest}
                    className="px-5 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-blue-700 transition"
                  >
                    Approve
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