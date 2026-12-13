"use client";

import { useEffect, useState, useMemo } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import * as XLSX from "xlsx";

interface RenewalRecord {
  id: string;
  amount: number;
  reference: string;
  paidat: string;
  status: string;
  licensecount: number;
}

export default function RenewalHistoryPage() {
  const supabase = supabaseBrowser();

  const [rows, setRows] = useState<RenewalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [fatalError, setFatalError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [sortField, setSortField] = useState("paidat");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  useEffect(() => {
    async function load() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const user = session?.user;
        if (!user) {
          setFatalError("You must be logged in.");
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from("AnnualPaymentHistory")
          .select("*")
          .eq("userid", user.id)
          .order("paidat", { ascending: false });

        if (error) {
          console.error("Error loading renewal history:", error);
          setFatalError("Unable to load renewal history.");
          setLoading(false);
          return;
        }

        setRows(data || []);
      } catch (err) {
        console.error("Unexpected error:", err);
        setFatalError("Unexpected error occurred.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [supabase]);

  const filtered = useMemo(() => {
    let r = [...rows];

    if (search.trim()) {
      const s = search.toLowerCase();
      r = r.filter(
        (x) =>
          x.reference.toLowerCase().includes(s) ||
          x.status.toLowerCase().includes(s)
      );
    }

    if (statusFilter !== "ALL") {
      r = r.filter((x) => x.status === statusFilter);
    }

    if (fromDate) {
      r = r.filter((x) => new Date(x.paidat) >= new Date(fromDate));
    }
    if (toDate) {
      r = r.filter((x) => new Date(x.paidat) <= new Date(toDate));
    }

    r.sort((a, b) => {
      const A = a[sortField as keyof RenewalRecord];
      const B = b[sortField as keyof RenewalRecord];

      if (A < B) return sortDir === "asc" ? -1 : 1;
      if (A > B) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return r;
  }, [rows, search, statusFilter, fromDate, toDate, sortField, sortDir]);

  const exportCSV = () => {
    const csvRows = [
      ["Date", "Amount", "Licenses", "Reference", "Status"],
      ...filtered.map((r) => [
        new Date(r.paidat).toLocaleString(),
        r.amount,
        r.licensecount,
        r.reference,
        r.status,
      ]),
    ];

    const csvContent =
      "data:text/csv;charset=utf-8," +
      csvRows.map((e) => e.join(",")).join("\n");

    const link = document.createElement("a");
    link.href = encodeURI(csvContent);
    link.download = "renewal-history.csv";
    link.click();
  };

  const exportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      filtered.map((r) => ({
        Date: new Date(r.paidat).toLocaleString(),
        Amount: r.amount,
        Licenses: r.licensecount,
        Reference: r.reference,
        Status: r.status,
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Renewals");
    XLSX.writeFile(workbook, "renewal-history.xlsx");
  };

  const exportPDF = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Subscription Renewals
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Renewal <span className="text-[#2563EB]">History</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Inspect past annual renewal payments, filter by status or date, and export records.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Records:</span>
            <span>{filtered.length}</span>
          </div>
        </div>

        {fatalError && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
            {fatalError}
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading renewal history…
          </div>
        )}

        {/* Filters */}
        <div className="p-5 sm:p-6 bg-white rounded-2xl shadow-2xs border border-slate-200 space-y-4">
          <input
            type="text"
            placeholder="Search reference or status..."
            className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <select
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="SUCCESS">SUCCESS</option>
              <option value="FAILED">FAILED</option>
            </select>

            <input
              type="date"
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />

            <input
              type="date"
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        </div>

        {/* Export Buttons */}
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

        {/* Table */}
        {!loading && filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            No renewal records found.
          </div>
        )}

        {filtered.length > 0 && (
          <div className="overflow-x-auto bg-white rounded-2xl shadow-2xs border border-slate-200">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  {["paidat", "amount", "licensecount", "reference", "status"].map(
                    (field) => (
                      <th
                        key={field}
                        className="px-4 py-3.5 font-bold cursor-pointer select-none"
                        onClick={() => {
                          if (sortField === field) {
                            setSortDir(sortDir === "asc" ? "desc" : "asc");
                          } else {
                            setSortField(field);
                            setSortDir("asc");
                          }
                        }}
                      >
                        {field.toUpperCase()}
                        {sortField === field
                          ? sortDir === "asc"
                            ? " ▲"
                            : " ▼"
                          : ""}
                      </th>
                    )
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {filtered.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-slate-50/80 transition"
                  >
                    <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                      {new Date(r.paidat).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 font-extrabold text-[#0A1628] whitespace-nowrap">
                      ₦{Number(r.amount).toLocaleString()}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-700 whitespace-nowrap">
                      {r.licensecount}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-800 break-all">
                      {r.reference}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                          r.status === "SUCCESS"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-red-50 text-red-700 border-red-200"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}