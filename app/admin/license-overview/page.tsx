"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Company {
  id: string;
  name: string;
  license_count: number;
  created_at: string;
}

interface CompanyWithUsage extends Company {
  active_machines: number;
  free_licenses: number;
  usage_percent: number;
}

type SortColumn =
  | "name"
  | "license_count"
  | "active_machines"
  | "free_licenses"
  | "usage_percent"
  | "created_at";
type SortDirection = "asc" | "desc";

export default function AdminLicenseOverviewPage() {
  const supabase = supabaseBrowser();

  const [companies, setCompanies] = useState<CompanyWithUsage[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<SortColumn>("usage_percent");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");

  const [page, setPage] = useState(1);
  const pageSize = 12;

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    // Load companies
    const { data: companiesData } = await supabase
      .from("companies")
      .select("*")
      .order("name", { ascending: true });

    // Load machine counts
    const { data: machineCounts } = await supabase
      .from("machines")
      .select("company_id, active");

    const usageMap: Record<string, number> = {};

    machineCounts?.forEach((m) => {
      if (m.active) {
        usageMap[m.company_id] = (usageMap[m.company_id] || 0) + 1;
      }
    });

    const formatted: CompanyWithUsage[] =
      companiesData?.map((c) => {
        const active = usageMap[c.id] || 0;
        const free = c.license_count - active;
        const percent =
          c.license_count === 0
            ? 0
            : Math.round((active / c.license_count) * 100);

        return {
          ...c,
          active_machines: active,
          free_licenses: free,
          usage_percent: percent,
        };
      }) || [];

    setCompanies(formatted);
    setLoading(false);
  }

  function handleSort(field: SortColumn) {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  function getSortIcon(field: SortColumn) {
    if (sortField !== field) return "";
    return sortDir === "asc" ? " ▲" : " ▼";
  }

  const processed = useMemo(() => {
    let list = [...companies];

    const s = search.toLowerCase();

    list = list.filter((c) => c.name.toLowerCase().includes(s));

    list.sort((a, b) => {
      const A = (a[sortField] ?? "").toString().toLowerCase();
      const B = (b[sortField] ?? "").toString().toLowerCase();

      if (A < B) return sortDir === "asc" ? -1 : 1;
      if (A > B) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return list;
  }, [companies, search, sortField, sortDir]);

  const totalPages = Math.ceil(processed.length / pageSize) || 1;
  const currentPage = Math.min(page, totalPages);
  const paginated = processed.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function exportCSV() {
    const headers = [
      "Company",
      "Total Licenses",
      "Active Machines",
      "Free Licenses",
      "Usage %",
      "Created At",
    ];

    const rowsCSV = processed.map((c) => [
      c.name,
      c.license_count,
      c.active_machines,
      c.free_licenses,
      c.usage_percent + "%",
      new Date(c.created_at).toLocaleString(),
    ]);

    const csv = [headers.join(","), ...rowsCSV.map((r) => r.join(","))].join(
      "\n"
    );

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "license_overview.csv";
    a.click();

    URL.revokeObjectURL(url);
  }

  function exportExcel() {
    const worksheet = XLSX.utils.json_to_sheet(
      processed.map((c) => ({
        Company: c.name,
        TotalLicenses: c.license_count,
        ActiveMachines: c.active_machines,
        FreeLicenses: c.free_licenses,
        UsagePercent: c.usage_percent + "%",
        CreatedAt: c.created_at,
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "License Overview");
    XLSX.writeFile(workbook, "license_overview.xlsx");
  }

  function exportPDF() {
    const doc = new jsPDF();
    doc.text("License Overview", 14, 10);

    autoTable(doc, {
      head: [["Company", "Total", "Active", "Free", "Usage %", "Created"]],
      body: processed.map((c) => [
        c.name,
        c.license_count,
        c.active_machines,
        c.free_licenses,
        c.usage_percent + "%",
        c.created_at,
      ]),
    });

    doc.save("license_overview.pdf");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-7xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
          Loading license overview…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Utilization
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              License <span className="text-[#2563EB]">Overview</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Monitor allocated licenses, active workstations, available capacity, and utilization rates.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Companies:</span>
            <span>{processed.length}</span>
          </div>
        </div>

        {/* SEARCH & EXPORT BAR */}
        <div className="p-4 sm:p-5 bg-white rounded-2xl shadow-2xs border border-slate-200 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <input
            type="text"
            placeholder="Search companies..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="flex-1 px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={exportCSV}
              className="px-4 py-2.5 rounded-full bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 transition"
            >
              Export CSV
            </button>

            <button
              type="button"
              onClick={exportExcel}
              className="px-4 py-2.5 rounded-full bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition"
            >
              Export Excel
            </button>

            <button
              type="button"
              onClick={exportPDF}
              className="px-4 py-2.5 rounded-full border border-slate-300 bg-white text-[#0A1628] text-xs font-bold hover:bg-slate-100 transition"
            >
              Export PDF
            </button>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto bg-white rounded-2xl shadow-2xs border border-slate-200">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("name")}
                >
                  Company{getSortIcon("name")}
                </th>

                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("license_count")}
                >
                  Total Licenses{getSortIcon("license_count")}
                </th>

                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("active_machines")}
                >
                  Active Machines{getSortIcon("active_machines")}
                </th>

                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("free_licenses")}
                >
                  Free Licenses{getSortIcon("free_licenses")}
                </th>

                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("usage_percent")}
                >
                  Usage %{getSortIcon("usage_percent")}
                </th>

                <th className="px-4 py-3.5 font-bold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {paginated.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                    {c.name}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-slate-800">
                    {c.license_count}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {c.active_machines}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {c.free_licenses}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                      {c.usage_percent}%
                    </span>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <Link
                      href={`/admin/company/${c.id}/machines`}
                      className="inline-flex items-center px-3.5 py-1.5 bg-[#0A1628] text-white rounded-full hover:bg-slate-800 text-xs font-bold transition"
                    >
                      View Machines
                    </Link>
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