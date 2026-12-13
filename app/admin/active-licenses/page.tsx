"use client";

import { useEffect, useState, useMemo } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function AdminActiveLicensesPage() {
  const supabase = supabaseBrowser();

  const [licenses, setLicenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [productFilter, setProductFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [sortField, setSortField] = useState("requestedAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [selectedLicense, setSelectedLicense] = useState<any>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [userDetails, setUserDetails] = useState<any>(null);

  useEffect(() => {
    loadLicenses();
  }, []);

  async function loadLicenses() {
    setLoading(true);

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
      .eq("status", "APPROVED")
      .order("requestedAt", { ascending: false });

    setLicenses(data || []);
    setLoading(false);
  }

  function handleSort(field: string) {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  function getSortIcon(field: string) {
    if (sortField !== field) return "";
    return sortDir === "asc" ? " ▲" : " ▼";
  }

  const processed = useMemo(() => {
    let rows = [...licenses];

    const s = search.toLowerCase();

    rows = rows.filter((l) => {
      const matchesSearch =
        (l.productName ?? "").toLowerCase().includes(s) ||
        (l.licenseKey ?? "").toLowerCase().includes(s) ||
        (l.requestKey ?? "").toLowerCase().includes(s) ||
        (l.notes ?? "").toLowerCase().includes(s);

      const matchesProduct =
        productFilter === "ALL" || l.productName === productFilter;

      const matchesStatus =
        statusFilter === "ALL" || l.status === statusFilter;

      return matchesSearch && matchesProduct && matchesStatus;
    });

    rows.sort((a, b) => {
      const A = (a[sortField] ?? "").toString().toLowerCase();
      const B = (b[sortField] ?? "").toString().toLowerCase();
      if (A < B) return sortDir === "asc" ? -1 : 1;
      if (A > B) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return rows;
  }, [licenses, search, productFilter, statusFilter, sortField, sortDir]);

  const totalPages = Math.ceil(processed.length / pageSize) || 1;
  const currentPage = Math.min(page, totalPages);
  const paginated = processed.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function openViewModal(lic: any) {
    setSelectedLicense(lic);
    setViewOpen(true);
  }

  async function loadUserDetails(userId: string) {
    const { data } = await supabase
      .from("users")
      .select("id, email, fullName, tenantId, created_at")
      .eq("id", userId)
      .single();

    setUserDetails(data);
    setUserDrawerOpen(true);
  }

  function exportCSV() {
    const headers = ["Product", "LicenseKey", "Notes", "User", "Created"];
    const rows = licenses.map((l) => [
      l.productName,
      l.licenseKey,
      l.notes || "",
      l.userId,
      l.requestedAt,
    ]);

    const csv =
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "active-licenses.csv";
    a.click();
  }

  function exportExcel() {
    const worksheet = XLSX.utils.json_to_sheet(
      licenses.map((l) => ({
        Product: l.productName,
        LicenseKey: l.licenseKey,
        Notes: l.notes || "",
        User: l.userId,
        Created: l.requestedAt,
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Active Licenses");
    XLSX.writeFile(workbook, "active-licenses.xlsx");
  }

  function exportPDF() {
    const doc = new jsPDF();
    doc.text("Active Licenses", 14, 10);

    autoTable(doc, {
      head: [["Product", "License Key", "Notes", "User", "Created"]],
      body: licenses.map((l) => [
        l.productName,
        l.licenseKey,
        l.notes || "",
        l.userId,
        l.requestedAt,
      ]),
    });

    doc.save("active-licenses.pdf");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Registry
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Active <span className="text-[#2563EB]">Licenses</span>
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Approved Records:</span>
            <span>{processed.length}</span>
          </div>
        </div>

        {/* FILTERS & EXPORTS */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="Search by product, key, request key, or notes..."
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
            {Array.from(new Set(licenses.map((l) => l.productName))).map(
              (p: any) =>
                p && (
                  <option key={p} value={p}>
                    {p}
                  </option>
                )
            )}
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
            <option value="APPROVED">APPROVED</option>
          </select>

          <button
            type="button"
            onClick={exportCSV}
            className="px-4 py-2.5 bg-[#0A1628] text-white text-xs font-bold rounded-full hover:bg-slate-800 transition"
          >
            Export CSV
          </button>

          <button
            type="button"
            onClick={exportExcel}
            className="px-4 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-full hover:bg-blue-700 transition"
          >
            Export Excel
          </button>

          <button
            type="button"
            onClick={exportPDF}
            className="px-4 py-2.5 border border-slate-300 bg-white text-[#0A1628] text-xs font-bold rounded-full hover:bg-slate-100 transition"
          >
            Export PDF
          </button>
        </div>

        {/* TABLE */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading active licenses...
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-2xs">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                <tr>
                  <th
                    className="px-5 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("productName")}
                  >
                    Product{getSortIcon("productName")}
                  </th>

                  <th
                    className="px-5 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("licenseKey")}
                  >
                    License Key{getSortIcon("licenseKey")}
                  </th>

                  <th
                    className="px-5 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("notes")}
                  >
                    Notes{getSortIcon("notes")}
                  </th>

                  <th
                    className="px-5 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("requestedAt")}
                  >
                    Created{getSortIcon("requestedAt")}
                  </th>

                  <th className="px-5 py-3.5 font-bold">User</th>
                  <th className="px-5 py-3.5 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {paginated.map((lic) => (
                  <tr
                    key={lic.id}
                    className="hover:bg-slate-50/80 transition"
                  >
                    <td className="px-5 py-3.5 font-semibold text-[#0A1628]">
                      {lic.productName}
                    </td>

                    <td className="px-5 py-3.5 font-mono text-xs text-slate-800 break-all">
                      {lic.licenseKey}
                    </td>

                    <td className="px-5 py-3.5 text-slate-600">
                      {lic.notes || (
                        <span className="italic text-slate-400">No notes</span>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                      {new Date(lic.requestedAt).toLocaleString()}
                    </td>

                    <td className="px-5 py-3.5 text-slate-700">{lic.userId}</td>

                    <td className="px-5 py-3.5 space-x-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openViewModal(lic)}
                        className="text-xs font-bold text-[#2563EB] hover:underline"
                      >
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => loadUserDetails(lic.userId)}
                        className="text-xs font-bold text-[#0A1628] hover:underline"
                      >
                        User
                      </button>
                    </td>
                  </tr>
                ))}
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
            <div className="bg-white w-full max-w-lg rounded-3xl shadow-xl p-6 sm:p-8 border border-slate-200">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider mb-2">
                License Record
              </div>
              <h2 className="text-2xl font-extrabold text-[#0A1628] mb-4">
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
                  <strong className="text-[#0A1628]">User ID:</strong>{" "}
                  {selectedLicense.userId}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Created:</strong>{" "}
                  {new Date(selectedLicense.requestedAt).toLocaleString()}
                </p>

                <div className="pt-1">
                  <label className="block font-bold text-[#0A1628] mb-1">
                    Notes
                  </label>
                  <textarea
                    className="w-full border border-slate-300 rounded-xl p-3 bg-slate-50 text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    rows={4}
                    value={selectedLicense.notes || ""}
                    onChange={(e) =>
                      setSelectedLicense({
                        ...selectedLicense,
                        notes: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setViewOpen(false)}
                  className="px-5 py-2.5 border border-slate-300 bg-white text-[#0A1628] text-xs font-bold rounded-full hover:bg-slate-100 transition"
                >
                  Close
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await supabase
                      .from("LicenseRequest")
                      .update({ notes: selectedLicense.notes })
                      .eq("id", selectedLicense.id);

                    setViewOpen(false);
                    loadLicenses();
                  }}
                  className="px-5 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-full hover:bg-blue-700 transition"
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* USER DETAILS DRAWER */}
        {userDrawerOpen && userDetails && (
          <div className="fixed inset-0 flex justify-end bg-slate-900/35 backdrop-blur-xs z-50">
            <div className="w-full max-w-sm bg-white h-full shadow-2xl p-6 sm:p-8 overflow-y-auto border-l border-slate-200 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider mb-2">
                  Account Profile
                </div>
                <h2 className="text-2xl font-extrabold text-[#0A1628] mb-5">
                  User Details
                </h2>

                <div className="space-y-3 text-sm text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <p className="m-0">
                    <strong className="text-[#0A1628]">ID:</strong>{" "}
                    {userDetails.id}
                  </p>
                  <p className="m-0 break-all">
                    <strong className="text-[#0A1628]">Email:</strong>{" "}
                    {userDetails.email}
                  </p>
                  <p className="m-0">
                    <strong className="text-[#0A1628]">Name:</strong>{" "}
                    {userDetails.fullName}
                  </p>
                  <p className="m-0">
                    <strong className="text-[#0A1628]">Tenant:</strong>{" "}
                    {userDetails.tenantId}
                  </p>
                  <p className="m-0">
                    <strong className="text-[#0A1628]">Created:</strong>{" "}
                    {new Date(userDetails.created_at).toLocaleString()}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setUserDrawerOpen(false)}
                className="mt-6 w-full px-5 py-3 bg-[#0A1628] text-white text-xs font-bold rounded-full hover:bg-slate-800 transition"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}