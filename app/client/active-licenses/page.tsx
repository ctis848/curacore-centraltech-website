"use client";

import React, { useEffect, useState, useMemo } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type LicenseRow = {
  id: string;
  productName: string | null;
  licenseKey: string | null;
  status: string;
  user_id: string;
  created_at: string;
  requestKey?: string | null;
  notes?: string | null;
};

export default function ClientLicensesPage() {
  const supabase = supabaseBrowser();

  const [user, setUser] = useState<any>(null);
  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<"ACTIVE" | "PENDING">("ACTIVE");

  const [search, setSearch] = useState("");
  const [productFilter, setProductFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [requestKeyFilter, setRequestKeyFilter] = useState<string>("");
  const [licenseKeyFilter, setLicenseKeyFilter] = useState<string>("");

  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  const [sortField, setSortField] = useState<keyof LicenseRow>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const [page, setPage] = useState(1);
  const pageSize = 10;

  // View Modal State
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<LicenseRow | null>(null);

  useEffect(() => {
    async function loadUser() {
      const { data } = await supabase.auth.getUser();
      setUser(data?.user || null);
    }
    loadUser();
  }, [supabase]);

  useEffect(() => {
    if (!user?.id) return;
    loadLicenses();
  }, [user, activeTab]);

  async function loadLicenses() {
    setLoading(true);

    if (activeTab === "ACTIVE") {
      const { data } = await supabase
        .from("LicenseRequest")
        .select(`
          id,
          productName,
          licenseKey,
          status,
          userId,
          requestedAt,
          requestKey,
          notes
        `)
        .eq("userId", user.id)
        .eq("status", "APPROVED")
        .order("requestedAt", { ascending: false });

      const mapped: LicenseRow[] = (data || []).map((l: any) => ({
        id: l.id,
        productName: l.productName,
        licenseKey: l.licenseKey,
        status: l.status,
        user_id: l.userId,
        created_at: l.requestedAt,
        requestKey: l.requestKey,
        notes: l.notes ?? null,
      }));

      setLicenses(mapped);
      setLoading(false);
      setPage(1);
      return;
    }

    if (activeTab === "PENDING") {
      const { data: reqs } = await supabase
        .from("LicenseRequest")
        .select(`
          id,
          productName,
          requestKey,
          status,
          userId,
          requestedAt,
          notes
        `)
        .eq("userId", user.id)
        .eq("status", "PENDING")
        .order("requestedAt", { ascending: false });

      const pendingMapped: LicenseRow[] = (reqs || []).map((r: any) => ({
        id: r.id,
        productName: r.productName,
        licenseKey: null,
        status: "PENDING",
        user_id: r.userId,
        created_at: r.requestedAt,
        requestKey: r.requestKey,
        notes: r.notes ?? null,
      }));

      setLicenses(pendingMapped);
      setLoading(false);
      setPage(1);
    }
  }

  function handleSort(field: keyof LicenseRow) {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  function getSortIcon(field: keyof LicenseRow) {
    if (sortField !== field) return "";
    return sortDir === "asc" ? " ▲" : " ▼";
  }

  function applyDateFilter(created: string) {
    if (!created) return false;
    const createdDate = new Date(created).getTime();
    if (dateFrom) {
      const from = new Date(dateFrom).getTime();
      if (createdDate < from) return false;
    }
    if (dateTo) {
      const to = new Date(dateTo).getTime();
      if (createdDate > to) return false;
    }
    return true;
  }

  function setPresetDays(days: number) {
    const now = new Date();
    const from = new Date();
    from.setDate(now.getDate() - days);
    setDateFrom(from.toISOString().slice(0, 10));
    setDateTo(now.toISOString().slice(0, 10));
  }

  function setPresetThisYear() {
    const now = new Date();
    const from = new Date(now.getFullYear(), 0, 1);
    const to = new Date(now.getFullYear(), 11, 31);
    setDateFrom(from.toISOString().slice(0, 10));
    setDateTo(to.toISOString().slice(0, 10));
  }

  const processed = useMemo(() => {
    let rows = [...licenses];

    const s = search.toLowerCase();

    rows = rows.filter((l) => {
      const matchesSearch =
        (l.productName ?? "").toLowerCase().includes(s) ||
        (l.licenseKey ?? "").toLowerCase().includes(s) ||
        (l.status ?? "").toLowerCase().includes(s) ||
        (l.requestKey ?? "").toLowerCase().includes(s) ||
        (l.notes ?? "").toLowerCase().includes(s);

      const matchesProduct =
        productFilter === "ALL" || (l.productName ?? "") === productFilter;

      const matchesStatus =
        statusFilter === "ALL" || l.status === statusFilter;

      const matchesRequestKey = (l.requestKey ?? "")
        .toLowerCase()
        .includes(requestKeyFilter.toLowerCase());

      const matchesLicenseKey = (l.licenseKey ?? "")
        .toLowerCase()
        .includes(licenseKeyFilter.toLowerCase());

      const matchesDate = applyDateFilter(l.created_at);

      return (
        matchesSearch &&
        matchesProduct &&
        matchesStatus &&
        matchesRequestKey &&
        matchesLicenseKey &&
        matchesDate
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
    licenses,
    search,
    productFilter,
    statusFilter,
    requestKeyFilter,
    licenseKeyFilter,
    dateFrom,
    dateTo,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.ceil(processed.length / pageSize) || 1;
  const currentPage = Math.min(page, totalPages);
  const paginated = processed.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function copyLicenseKey(key: string | null) {
    navigator.clipboard.writeText(key ?? "");
    alert("License key copied");
  }

  function downloadLicense(lic: LicenseRow) {
    const content = `PRODUCT=${lic.productName ?? ""}
LICENSE_KEY=${lic.licenseKey ?? ""}
USER=${lic.user_id ?? ""}
NOTES=${lic.notes ?? ""}`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${lic.productName ?? "license"}-license.txt`;
    a.click();

    URL.revokeObjectURL(url);
  }

  function downloadAllLicenses() {
    if (processed.length === 0) return;

    const lines = processed.map(
      (lic) =>
        `PRODUCT=${lic.productName ?? ""}
LICENSE_KEY=${lic.licenseKey ?? ""}
STATUS=${lic.status}
USER=${lic.user_id}
CREATED=${lic.created_at}
REQUEST_KEY=${lic.requestKey ?? ""}
NOTES=${lic.notes ?? ""}
---\n`
    );

    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "all-licenses.txt";
    a.click();

    URL.revokeObjectURL(url);
  }

  function exportExcel() {
    const worksheet = XLSX.utils.json_to_sheet(
      processed.map((l) => ({
        Product: l.productName ?? "",
        LicenseKey: l.licenseKey ?? "",
        Notes: l.notes ?? "",
        Status: l.status,
        Created: l.created_at,
        RequestKey: l.requestKey ?? "",
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Licenses");
    XLSX.writeFile(workbook, "licenses.xlsx");
  }

  function exportCSV() {
    const headers = [
      "Product",
      "LicenseKey",
      "Notes",
      "Status",
      "Created",
      "RequestKey",
    ];
    const rows = processed.map((l) => [
      l.productName ?? "",
      l.licenseKey ?? "",
      l.notes ?? "",
      l.status,
      l.created_at,
      l.requestKey ?? "",
    ]);

    const csv = [
      headers.join(","),
      ...rows.map((r) =>
        r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "licenses.csv";
    a.click();

    URL.revokeObjectURL(url);
  }

  function exportPDF() {
    const doc = new jsPDF();
    doc.text("Licenses", 14, 10);

    autoTable(doc, {
      head: [
        ["Product", "License Key", "Notes", "Status", "Created", "Request Key"],
      ],
      body: processed.map((l) => [
        String(l.productName ?? ""),
        String(l.licenseKey ?? ""),
        String(l.notes ?? ""),
        String(l.status ?? ""),
        String(l.created_at ?? ""),
        String(l.requestKey ?? ""),
      ]),
    });

    doc.save("licenses.pdf");
  }

  const uniqueProducts = Array.from(
    new Set(licenses.map((l) => l.productName).filter(Boolean))
  ) as string[];

  const uniqueStatuses = Array.from(
    new Set(licenses.map((l) => l.status).filter(Boolean))
  ) as string[];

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
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              {activeTab === "ACTIVE" ? (
                <>
                  Active <span className="text-[#2563EB]">Licenses</span>
                </>
              ) : (
                <>
                  Pending License <span className="text-[#2563EB]">Requests</span>
                </>
              )}
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              View, copy, download, and export your organization&apos;s CentralCore licenses.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Matching Records:</span>
            <span>{processed.length}</span>
          </div>
        </div>

        {/* TABS */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("ACTIVE")}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition shadow-2xs ${
              activeTab === "ACTIVE"
                ? "bg-[#2563EB] text-white"
                : "bg-white text-[#0A1628] border border-slate-300 hover:bg-slate-100"
            }`}
          >
            Active Licenses
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("PENDING")}
            className={`px-5 py-2.5 rounded-full text-xs font-bold transition shadow-2xs ${
              activeTab === "PENDING"
                ? "bg-[#2563EB] text-white"
                : "bg-white text-[#0A1628] border border-slate-300 hover:bg-slate-100"
            }`}
          >
            Pending Requests
          </button>
        </div>

        {/* FILTERS & EXPORTS CARD */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap gap-3 items-center">
            <input
              type="text"
              placeholder="Search by product, key, request key, status, or notes..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl flex-1 min-w-[220px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />

            <select
              className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={productFilter}
              onChange={(e) => {
                setProductFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Products</option>
              {uniqueProducts.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Status</option>
              {uniqueStatuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Filter by Request Key"
              value={requestKeyFilter}
              onChange={(e) => {
                setRequestKeyFilter(e.target.value);
                setPage(1);
              }}
              className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl min-w-[180px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />

            <input
              type="text"
              placeholder="Filter by License Key"
              value={licenseKeyFilter}
              onChange={(e) => {
                setLicenseKeyFilter(e.target.value);
                setPage(1);
              }}
              className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl min-w-[180px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          {/* DATE FILTERS */}
          <div className="flex flex-wrap gap-3 items-center pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Created From:
              </span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                To:
              </span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-1.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <button
              type="button"
              onClick={() => setPresetDays(7)}
              className="px-3.5 py-1.5 text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200 rounded-full hover:bg-blue-100 transition"
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => setPresetDays(30)}
              className="px-3.5 py-1.5 text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200 rounded-full hover:bg-blue-100 transition"
            >
              Last 30 Days
            </button>
            <button
              type="button"
              onClick={setPresetThisYear}
              className="px-3.5 py-1.5 text-xs font-bold bg-slate-100 text-[#0A1628] border border-slate-200 rounded-full hover:bg-slate-200 transition"
            >
              This Year
            </button>
            <button
              type="button"
              onClick={() => {
                setDateFrom("");
                setDateTo("");
              }}
              className="px-3.5 py-1.5 text-xs font-bold bg-white text-slate-600 border border-slate-300 rounded-full hover:bg-slate-100 transition"
            >
              Clear Dates
            </button>
          </div>

          {/* EXPORT BUTTONS */}
          <div className="flex flex-wrap gap-2.5 items-center pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={exportCSV}
              className="px-4 py-2 bg-[#0A1628] text-white text-xs font-bold rounded-full hover:bg-slate-800 transition"
            >
              Export CSV
            </button>
            <button
              type="button"
              onClick={exportExcel}
              className="px-4 py-2 bg-[#2563EB] text-white text-xs font-bold rounded-full hover:bg-blue-700 transition"
            >
              Export Excel
            </button>
            <button
              type="button"
              onClick={exportPDF}
              className="px-4 py-2 border border-slate-300 bg-white text-[#0A1628] text-xs font-bold rounded-full hover:bg-slate-100 transition"
            >
              Export PDF
            </button>
            <button
              type="button"
              onClick={downloadAllLicenses}
              className="px-4 py-2 border border-blue-200 bg-blue-50 text-[#2563EB] text-xs font-bold rounded-full hover:bg-blue-100 transition"
            >
              Download All Licenses
            </button>
          </div>
        </div>

        {/* TABLE */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading licenses…
          </div>
        )}

        {!loading && processed.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            {activeTab === "ACTIVE"
              ? "No active licenses found."
              : "No pending requests found."}
          </div>
        )}

        {!loading && processed.length > 0 && (
          <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-2xs">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th
                    className="px-4 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("productName")}
                  >
                    Product{getSortIcon("productName")}
                  </th>

                  {activeTab === "PENDING" && (
                    <th
                      className="px-4 py-3.5 cursor-pointer font-bold select-none"
                      onClick={() => handleSort("requestKey")}
                    >
                      Request Key{getSortIcon("requestKey")}
                    </th>
                  )}

                  <th
                    className="px-4 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("licenseKey")}
                  >
                    License Key{getSortIcon("licenseKey")}
                  </th>

                  <th
                    className="px-4 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("notes")}
                  >
                    Notes{getSortIcon("notes")}
                  </th>

                  <th
                    className="px-4 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("status")}
                  >
                    Status{getSortIcon("status")}
                  </th>

                  <th
                    className="px-4 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("created_at")}
                  >
                    Created{getSortIcon("created_at")}
                  </th>

                  <th className="px-4 py-3.5 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {paginated.map((lic) => {
                  const statusUpper = (lic.status || "").toUpperCase();
                  const isApprovedOrActive =
                    statusUpper === "ACTIVE" || statusUpper === "APPROVED";

                  return (
                    <tr
                      key={lic.id}
                      className="hover:bg-slate-50/80 transition"
                    >
                      <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                        {lic.productName ?? "N/A"}
                      </td>

                      {activeTab === "PENDING" && (
                        <td className="px-4 py-3.5 font-mono text-xs text-slate-800 break-all">
                          {lic.requestKey ?? "N/A"}
                        </td>
                      )}

                      <td className="px-4 py-3.5 font-mono text-xs text-slate-800 break-all">
                        {lic.licenseKey ?? "N/A"}
                      </td>

                      <td className="px-4 py-3.5 text-slate-600">
                        {lic.notes ? (
                          <span>{lic.notes}</span>
                        ) : (
                          <span className="text-slate-400 italic">No notes</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                            isApprovedOrActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : statusUpper === "PENDING"
                              ? "bg-amber-50 text-amber-800 border-amber-200"
                              : "bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          {lic.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {new Date(lic.created_at).toLocaleString()}
                      </td>

                      <td className="px-4 py-3.5 space-x-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLicense(lic);
                            setViewOpen(true);
                          }}
                          className="text-xs font-bold text-[#2563EB] hover:underline"
                        >
                          View
                        </button>

                        {lic.licenseKey && (
                          <>
                            <button
                              type="button"
                              onClick={() => copyLicenseKey(lic.licenseKey)}
                              className="text-xs font-bold text-[#0A1628] hover:underline"
                            >
                              Copy
                            </button>

                            <button
                              type="button"
                              onClick={() => downloadLicense(lic)}
                              className="text-xs font-bold text-emerald-700 hover:underline"
                            >
                              Download
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION */}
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

        {/* VIEW LICENSE MODAL */}
        {viewOpen && selectedLicense && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl p-6 sm:p-8 border border-slate-200">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider mb-2">
                License Record
              </div>
              <h2 className="text-2xl font-extrabold text-[#0A1628] mb-4 m-0">
                License Details
              </h2>

              <div className="space-y-3 text-sm text-slate-700">
                <p className="m-0">
                  <strong className="text-[#0A1628]">Product:</strong>{" "}
                  {selectedLicense.productName}
                </p>
                <p className="m-0 break-all">
                  <strong className="text-[#0A1628]">License Key:</strong>{" "}
                  <span className="font-mono">{selectedLicense.licenseKey}</span>
                </p>
                <p className="m-0 break-all">
                  <strong className="text-[#0A1628]">Request Key:</strong>{" "}
                  <span className="font-mono">{selectedLicense.requestKey}</span>
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Status:</strong>{" "}
                  {selectedLicense.status}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Created:</strong>{" "}
                  {new Date(selectedLicense.created_at).toLocaleString()}
                </p>

                <div className="pt-1">
                  <label className="block font-bold text-[#0A1628] mb-1">
                    Notes
                  </label>
                  <textarea
                    className="w-full border border-slate-300 rounded-xl p-3 mt-1 bg-slate-50 text-[#0A1628]"
                    rows={4}
                    value={selectedLicense.notes || ""}
                    readOnly
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setViewOpen(false)}
                  className="px-5 py-2.5 bg-[#0A1628] text-white text-xs font-bold rounded-full hover:bg-slate-800 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}