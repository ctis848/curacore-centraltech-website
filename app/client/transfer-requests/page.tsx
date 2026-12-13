"use client";

import { useEffect, useState, useMemo } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type TransferRequest = {
  id: string;
  licenseId: string;
  oldUserEmail: string;
  newUserEmail: string;
  status: string;
  createdAt: string;
};

export default function TransferRequestsPage() {
  const supabase = supabaseBrowser();

  const [requests, setRequests] = useState<TransferRequest[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [licenseFilter, setLicenseFilter] = useState("ALL");
  const [newEmailFilter, setNewEmailFilter] = useState("");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [sortField, setSortField] =
    useState<keyof TransferRequest>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const [page, setPage] = useState(1);
  const pageSize = 10;

  useEffect(() => {
    loadRequests();
  }, []);

  async function loadRequests() {
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setRequests([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("LicenseTransferRequest")
      .select("*")
      .eq("oldUserEmail", user.email)
      .order("createdAt", { ascending: false });

    if (!error && data) setRequests(data as TransferRequest[]);
    setLoading(false);
  }

  function handleSort(field: keyof TransferRequest) {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  function getSortIcon(field: keyof TransferRequest) {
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
    let rows = [...requests];

    const s = search.toLowerCase();

    rows = rows.filter((r) => {
      const matchesSearch =
        r.licenseId.toLowerCase().includes(s) ||
        r.oldUserEmail.toLowerCase().includes(s) ||
        r.newUserEmail.toLowerCase().includes(s) ||
        r.status.toLowerCase().includes(s);

      const matchesStatus =
        statusFilter === "ALL" || r.status === statusFilter;

      const matchesLicense =
        licenseFilter === "ALL" || r.licenseId === licenseFilter;

      const matchesNewEmail = r.newUserEmail
        .toLowerCase()
        .includes(newEmailFilter.toLowerCase());

      const matchesDate = applyDateFilter(r.createdAt);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesLicense &&
        matchesNewEmail &&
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
    requests,
    search,
    statusFilter,
    licenseFilter,
    newEmailFilter,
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

  function exportCSV() {
    const headers = ["License", "From", "To", "Status", "Created"];
    const rows = processed.map((r) => [
      r.licenseId,
      r.oldUserEmail,
      r.newUserEmail,
      r.status,
      r.createdAt,
    ]);

    const csv = [
      headers.join(","),
      ...rows.map((r) => r.map((v) => `"${v}"`).join(",")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "transfer_requests.csv";
    a.click();

    URL.revokeObjectURL(url);
  }

  function exportExcel() {
    const worksheet = XLSX.utils.json_to_sheet(
      processed.map((r) => ({
        License: r.licenseId,
        From: r.oldUserEmail,
        To: r.newUserEmail,
        Status: r.status,
        Created: r.createdAt,
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Transfer Requests");
    XLSX.writeFile(workbook, "transfer_requests.xlsx");
  }

  function exportPDF() {
    const doc = new jsPDF();
    doc.text("Transfer Requests", 14, 10);

    autoTable(doc, {
      head: [["License", "From", "To", "Status", "Created"]],
      body: processed.map((r) => [
        String(r.licenseId),
        String(r.oldUserEmail),
        String(r.newUserEmail),
        String(r.status),
        String(r.createdAt),
      ]),
    });

    doc.save("transfer_requests.pdf");
  }

  const uniqueLicenses = Array.from(new Set(requests.map((r) => r.licenseId)));

  const uniqueStatuses = Array.from(new Set(requests.map((r) => r.status)));

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-7xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading transfer requests…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Transfers
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Transfer <span className="text-[#2563EB]">Requests</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Track outgoing license transfer requests, statuses, and export records.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Matching Requests:</span>
            <span>{processed.length}</span>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="p-5 sm:p-6 bg-white rounded-2xl shadow-2xs border border-slate-200 space-y-4">
          <input
            type="text"
            placeholder="Search by license, email, or status..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl w-full focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <select
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={licenseFilter}
              onChange={(e) => {
                setLicenseFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Licenses</option>
              {uniqueLicenses.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>

            <select
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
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
              placeholder="Filter by new user email"
              value={newEmailFilter}
              onChange={(e) => {
                setNewEmailFilter(e.target.value);
                setPage(1);
              }}
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />

            <div className="flex flex-col">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                From
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="px-3.5 py-2 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                To
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="px-3.5 py-2 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          </div>

          {/* Date Presets */}
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setPresetDays(7);
                setPage(1);
              }}
              className="px-3.5 py-1.5 text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200 rounded-full hover:bg-blue-100 transition"
            >
              Last 7 Days
            </button>
            <button
              type="button"
              onClick={() => {
                setPresetDays(30);
                setPage(1);
              }}
              className="px-3.5 py-1.5 text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200 rounded-full hover:bg-blue-100 transition"
            >
              Last 30 Days
            </button>
            <button
              type="button"
              onClick={() => {
                setPresetThisYear();
                setPage(1);
              }}
              className="px-3.5 py-1.5 text-xs font-bold bg-slate-100 text-[#0A1628] border border-slate-200 rounded-full hover:bg-slate-200 transition"
            >
              This Year
            </button>
            <button
              type="button"
              onClick={() => {
                setDateFrom("");
                setDateTo("");
                setPage(1);
              }}
              className="px-3.5 py-1.5 text-xs font-bold bg-white text-slate-600 border border-slate-300 rounded-full hover:bg-slate-100 transition"
            >
              Clear Dates
            </button>
          </div>
        </div>

        {/* EXPORT BUTTONS */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={exportCSV}
            className="px-5 py-2.5 rounded-full bg-[#0A1628] text-white text-xs font-bold shadow-2xs hover:bg-slate-800 transition"
          >
            Export CSV
          </button>

          <button
            type="button"
            onClick={exportExcel}
            className="px-5 py-2.5 rounded-full bg-[#2563EB] text-white text-xs font-bold shadow-2xs hover:bg-blue-700 transition"
          >
            Export Excel
          </button>

          <button
            type="button"
            onClick={exportPDF}
            className="px-5 py-2.5 rounded-full border border-slate-300 bg-white text-[#0A1628] text-xs font-bold shadow-2xs hover:bg-slate-100 transition"
          >
            Export PDF
          </button>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto bg-white rounded-2xl shadow-2xs border border-slate-200">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("licenseId")}
                >
                  License{getSortIcon("licenseId")}
                </th>
                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("oldUserEmail")}
                >
                  From{getSortIcon("oldUserEmail")}
                </th>
                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("newUserEmail")}
                >
                  To{getSortIcon("newUserEmail")}
                </th>
                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("status")}
                >
                  Status{getSortIcon("status")}
                </th>
                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("createdAt")}
                >
                  Created{getSortIcon("createdAt")}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {paginated.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#0A1628]">
                    {req.licenseId}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {req.oldUserEmail}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {req.newUserEmail}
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
                    {new Date(req.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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
      </div>
    </div>
  );
}