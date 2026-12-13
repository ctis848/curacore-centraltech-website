"use client";

import { useEffect, useState, useMemo } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Machine {
  id: string;
  device_id: string;
  company_id: string;
  active: boolean;
  created_at: string;
  device_name: string | null;
  ip_address: string | null;
  companies: {
    name: string;
  } | null;
}

type SortColumn =
  | "device_id"
  | "created_at"
  | "device_name"
  | "ip_address"
  | "active"
  | "company";
type SortDirection = "asc" | "desc";

export default function AdminMachineHistoryPage() {
  const supabase = supabaseBrowser();

  const [rows, setRows] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [companyFilter, setCompanyFilter] = useState("ALL");
  const [deviceFilter, setDeviceFilter] = useState("");
  const [ipFilter, setIpFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [sortField, setSortField] = useState<SortColumn>("created_at");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");

  const [page, setPage] = useState(1);
  const pageSize = 15;

  const [selected, setSelected] = useState<Machine | null>(null);

  function getActivationAge(date: string) {
    const now = new Date();
    const act = new Date(date);
    const diff = now.getTime() - act.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return "Today";
    if (days === 1) return "1 day ago";
    return `${days} days ago`;
  }

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const { data, error } = await supabase
      .from("machines")
      .select("*, companies(name)")
      .order("created_at", { ascending: false });

    if (error) console.error(error);

    setRows(data || []);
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

  const processed = useMemo(() => {
    let list = [...rows];

    const s = search.toLowerCase();

    list = list.filter((r) => {
      const matchesSearch =
        r.device_id.toLowerCase().includes(s) ||
        (r.device_name ?? "").toLowerCase().includes(s) ||
        (r.companies?.name ?? "").toLowerCase().includes(s);

      const matchesCompany =
        companyFilter === "ALL" || r.companies?.name === companyFilter;

      const matchesDevice = (r.device_name ?? "")
        .toLowerCase()
        .includes(deviceFilter.toLowerCase());

      const matchesIp = (r.ip_address ?? "")
        .toLowerCase()
        .includes(ipFilter.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && r.active) ||
        (statusFilter === "INACTIVE" && !r.active);

      const matchesDate = applyDateFilter(r.created_at);

      return (
        matchesSearch &&
        matchesCompany &&
        matchesDevice &&
        matchesIp &&
        matchesStatus &&
        matchesDate
      );
    });

    list.sort((a, b) => {
      const A =
        sortField === "company"
          ? (a.companies?.name ?? "").toLowerCase()
          : (a[sortField] ?? "").toString().toLowerCase();

      const B =
        sortField === "company"
          ? (b.companies?.name ?? "").toLowerCase()
          : (b[sortField] ?? "").toString().toLowerCase();

      if (A < B) return sortDir === "asc" ? -1 : 1;
      if (A > B) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return list;
  }, [
    rows,
    search,
    companyFilter,
    deviceFilter,
    ipFilter,
    statusFilter,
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
    const headers = [
      "Machine ID",
      "Device ID",
      "Company",
      "Activated On",
      "Activation Age",
      "Device Name",
      "IP Address",
      "Status",
    ];

    const rowsCSV = processed.map((r) => [
      r.id,
      r.device_id,
      r.companies?.name ?? "",
      new Date(r.created_at).toLocaleString(),
      getActivationAge(r.created_at),
      r.device_name || "",
      r.ip_address || "",
      r.active ? "Active" : "Inactive",
    ]);

    const csv = [headers.join(","), ...rowsCSV.map((r) => r.join(","))].join(
      "\n"
    );

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "admin_machine_history.csv";
    a.click();

    URL.revokeObjectURL(url);
  }

  function exportExcel() {
    const worksheet = XLSX.utils.json_to_sheet(
      processed.map((r) => ({
        MachineID: r.id,
        DeviceID: r.device_id,
        Company: r.companies?.name,
        ActivatedOn: r.created_at,
        ActivationAge: getActivationAge(r.created_at),
        DeviceName: r.device_name,
        IPAddress: r.ip_address,
        Status: r.active ? "Active" : "Inactive",
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Machine History");
    XLSX.writeFile(workbook, "admin_machine_history.xlsx");
  }

  function exportPDF() {
    const doc = new jsPDF();
    doc.text("Admin Machine Activation History", 14, 10);

    autoTable(doc, {
      head: [
        [
          "Machine ID",
          "Device ID",
          "Company",
          "Activated On",
          "Device",
          "IP",
          "Status",
        ],
      ],
      body: processed.map((r) => [
        r.id,
        r.device_id,
        r.companies?.name ?? "",
        r.created_at,
        r.device_name ?? "",
        r.ip_address ?? "",
        r.active ? "Active" : "Inactive",
      ]),
    });

    doc.save("admin_machine_history.pdf");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-7xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading machine history…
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
              CentralCore Workstation Audit
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Admin Machine Activation{" "}
              <span className="text-[#2563EB]">History</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Search, filter, and export workstation activation logs across all companies.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Matching Records:</span>
            <span>{processed.length}</span>
          </div>
        </div>

        {/* FILTER BAR */}
        <div className="p-5 sm:p-6 bg-white rounded-2xl shadow-2xs border border-slate-200 space-y-4">
          <input
            type="text"
            placeholder="Search by device ID, device name, or company..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <select
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={companyFilter}
              onChange={(e) => {
                setCompanyFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Companies</option>
              {Array.from(new Set(rows.map((r) => r.companies?.name)))
                .filter(Boolean)
                .map((c) => (
                  <option key={c} value={c ?? ""}>
                    {c}
                  </option>
                ))}
            </select>

            <input
              type="text"
              placeholder="Device name"
              value={deviceFilter}
              onChange={(e) => {
                setDeviceFilter(e.target.value);
                setPage(1);
              }}
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />

            <input
              type="text"
              placeholder="IP address"
              value={ipFilter}
              onChange={(e) => {
                setIpFilter(e.target.value);
                setPage(1);
              }}
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />

            <select
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active Only</option>
              <option value="INACTIVE">Inactive Only</option>
            </select>
          </div>

          {/* DATE FILTERS */}
          <div className="flex flex-wrap gap-3 items-end pt-1">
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

            <button
              type="button"
              onClick={() => {
                const now = new Date();
                const from = new Date();
                from.setDate(now.getDate() - 7);
                setDateFrom(from.toISOString().slice(0, 10));
                setDateTo(now.toISOString().slice(0, 10));
                setPage(1);
              }}
              className="px-3.5 py-2 text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200 rounded-full hover:bg-blue-100 transition"
            >
              Last 7 Days
            </button>

            <button
              type="button"
              onClick={() => {
                const now = new Date();
                const from = new Date();
                from.setDate(now.getDate() - 30);
                setDateFrom(from.toISOString().slice(0, 10));
                setDateTo(now.toISOString().slice(0, 10));
                setPage(1);
              }}
              className="px-3.5 py-2 text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200 rounded-full hover:bg-blue-100 transition"
            >
              Last 30 Days
            </button>

            <button
              type="button"
              onClick={() => {
                const now = new Date();
                const from = new Date(now.getFullYear(), 0, 1);
                const to = new Date(now.getFullYear(), 11, 31);
                setDateFrom(from.toISOString().slice(0, 10));
                setDateTo(to.toISOString().slice(0, 10));
                setPage(1);
              }}
              className="px-3.5 py-2 text-xs font-bold bg-slate-100 text-[#0A1628] border border-slate-200 rounded-full hover:bg-slate-200 transition"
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
              className="px-3.5 py-2 text-xs font-bold bg-white text-slate-600 border border-slate-300 rounded-full hover:bg-slate-100 transition"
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
                  onClick={() => handleSort("device_id")}
                >
                  Device ID{getSortIcon("device_id")}
                </th>

                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("company")}
                >
                  Company{getSortIcon("company")}
                </th>

                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("created_at")}
                >
                  Activated On{getSortIcon("created_at")}
                </th>

                <th className="px-4 py-3.5 font-bold">Activation Age</th>

                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("device_name")}
                >
                  Device Name{getSortIcon("device_name")}
                </th>

                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("ip_address")}
                >
                  IP Address{getSortIcon("ip_address")}
                </th>

                <th
                  className="px-4 py-3.5 font-bold cursor-pointer select-none"
                  onClick={() => handleSort("active")}
                >
                  Status{getSortIcon("active")}
                </th>

                <th className="px-4 py-3.5 font-bold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {paginated.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3.5 font-mono text-xs text-[#0A1628] break-all">
                    {row.device_id}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-[#0A1628]">
                    {row.companies?.name}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                    {new Date(row.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3.5 text-[#2563EB] font-bold whitespace-nowrap">
                    {getActivationAge(row.created_at)}
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">
                    {row.device_name || "Unknown"}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-700">
                    {row.ip_address || "Unknown"}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    {row.active ? (
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        Active
                      </span>
                    ) : (
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                        Inactive
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelected(row)}
                      className="px-3.5 py-1.5 bg-[#0A1628] text-white rounded-full hover:bg-slate-800 text-xs font-bold transition"
                    >
                      View Details
                    </button>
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

        {/* MODAL */}
        {selected && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-2xl w-full max-w-lg border border-slate-200 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                Workstation Record
              </div>
              <h2 className="text-2xl font-extrabold text-[#0A1628] m-0">
                Machine Details
              </h2>

              <div className="space-y-2.5 text-sm text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p className="m-0 break-all">
                  <strong className="text-[#0A1628]">Machine ID:</strong>{" "}
                  <span className="font-mono text-xs">{selected.id}</span>
                </p>
                <p className="m-0 break-all">
                  <strong className="text-[#0A1628]">Device ID:</strong>{" "}
                  <span className="font-mono text-xs">{selected.device_id}</span>
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Company:</strong>{" "}
                  {selected.companies?.name ?? "Unknown"}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Activated On:</strong>{" "}
                  {new Date(selected.created_at).toLocaleString()}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Activation Age:</strong>{" "}
                  {getActivationAge(selected.created_at)}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Device Name:</strong>{" "}
                  {selected.device_name || "Unknown"}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">IP Address:</strong>{" "}
                  <span className="font-mono text-xs">
                    {selected.ip_address || "Unknown"}
                  </span>
                </p>
                <p className="m-0 flex items-center gap-2">
                  <strong className="text-[#0A1628]">Status:</strong>
                  {selected.active ? (
                    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active
                    </span>
                  ) : (
                    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                      Inactive
                    </span>
                  )}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-5 py-2.5 bg-[#0A1628] text-white rounded-full hover:bg-slate-800 text-xs font-bold shadow-2xs transition"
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