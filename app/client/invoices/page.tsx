"use client";

import { useEffect, useState, useMemo } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

type SortColumn = "id" | "amount" | "status" | "createdAt" | "currency";
type SortDirection = "asc" | "desc";

interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  paidAt?: string | null;
  description?: string | null;
}

export default function InvoicesPage() {
  const supabase = supabaseBrowser();

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currencyFilter, setCurrencyFilter] = useState("ALL");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [sortField, setSortField] = useState<SortColumn>("createdAt");
  const [sortDir, setSortDir] = useState<SortDirection>("desc");

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [selected, setSelected] = useState<Invoice | null>(null);

  useEffect(() => {
    loadInvoices();
  }, []);

  // Correct invoice loading logic
  async function loadInvoices() {
    setLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = session?.user;
    if (!user) {
      setInvoices([]);
      setLoading(false);
      return;
    }

    // Get client by auth_user_id
    const { data: client, error: clientErr } = await supabase
      .from("clients")
      .select("id")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (clientErr || !client) {
      console.error("Client not found:", clientErr);
      setInvoices([]);
      setLoading(false);
      return;
    }

    // Load invoices by client_id
    const { data, error } = await supabase
      .from("invoices")
      .select("*")
      .eq("client_id", client.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading invoices:", error);
      setInvoices([]);
      setLoading(false);
      return;
    }

    const normalized: Invoice[] = (data ?? []).map((inv: any) => ({
      id: inv.id,
      amount: Number(inv.amount ?? 0),
      status: inv.status ?? "PENDING",
      currency: inv.currency ?? "NGN",
      description: inv.description ?? null,
      createdAt: inv.created_at ?? "",
      paidAt: inv.paid_at ?? null,
    }));

    setInvoices(normalized);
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
    if (Number.isNaN(createdDate)) return false;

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
    let rows = [...invoices];

    const s = search.toLowerCase();

    rows = rows.filter((inv) => {
      const matchesSearch =
        inv.id.toLowerCase().includes(s) ||
        inv.status.toLowerCase().includes(s);

      const matchesStatus =
        statusFilter === "ALL" || inv.status === statusFilter;

      const matchesCurrency =
        currencyFilter === "ALL" || inv.currency === currencyFilter;

      const matchesMin =
        minAmount === "" || inv.amount >= Number(minAmount);

      const matchesMax =
        maxAmount === "" || inv.amount <= Number(maxAmount);

      const matchesDate = applyDateFilter(inv.createdAt);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCurrency &&
        matchesMin &&
        matchesMax &&
        matchesDate
      );
    });

    rows.sort((a, b) => {
      const A = String((a as any)[sortField] ?? "").toLowerCase();
      const B = String((b as any)[sortField] ?? "").toLowerCase();

      if (A < B) return sortDir === "asc" ? -1 : 1;
      if (A > B) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return rows;
  }, [
    invoices,
    search,
    statusFilter,
    currencyFilter,
    minAmount,
    maxAmount,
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
      "Invoice ID",
      "Amount",
      "Currency",
      "Status",
      "Created",
      "Paid",
    ];

    const rows = processed.map((inv) => [
      inv.id,
      inv.amount,
      inv.currency,
      inv.status,
      inv.createdAt,
      inv.paidAt ?? "",
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join(
      "\n"
    );

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "invoices.csv";
    a.click();

    URL.revokeObjectURL(url);
  }

  function exportExcel() {
    const worksheet = XLSX.utils.json_to_sheet(
      processed.map((inv) => ({
        InvoiceID: inv.id,
        Amount: inv.amount,
        Currency: inv.currency,
        Status: inv.status,
        Created: inv.createdAt,
        Paid: inv.paidAt ?? "",
      }))
    );

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Invoices");
    XLSX.writeFile(workbook, "invoices.xlsx");
  }

  function exportPDF() {
    const doc = new jsPDF();
    doc.text("Invoices", 14, 10);

    autoTable(doc, {
      head: [["Invoice ID", "Amount", "Currency", "Status", "Created"]],
      body: processed.map((inv) => [
        inv.id,
        String(inv.amount),
        inv.currency,
        inv.status,
        inv.createdAt,
      ]),
    });

    doc.save("invoices.pdf");
  }

  const uniqueCurrencies = Array.from(
    new Set(invoices.map((i) => i.currency))
  );

  const uniqueStatuses = Array.from(
    new Set(invoices.map((i) => i.status))
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-7xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading invoices…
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
              CentralCore Client Billing
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Invoices &amp; <span className="text-[#2563EB]">Payments</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              View, filter, and export your organization&apos;s invoices and payment statuses.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Matching Invoices:</span>
            <span>{processed.length}</span>
          </div>
        </div>

        {/* FILTER BAR & EXPORTS */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex flex-wrap gap-3 items-center">
            <input
              type="text"
              placeholder="Search by invoice ID or status..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="flex-1 px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl min-w-[220px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />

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

            <select
              className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={currencyFilter}
              onChange={(e) => {
                setCurrencyFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">All Currencies</option>
              {uniqueCurrencies.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder="Min Amount"
              value={minAmount}
              onChange={(e) => {
                setMinAmount(e.target.value);
                setPage(1);
              }}
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl w-32 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />

            <input
              type="number"
              placeholder="Max Amount"
              value={maxAmount}
              onChange={(e) => {
                setMaxAmount(e.target.value);
                setPage(1);
              }}
              className="px-3.5 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl w-32 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          {/* DATE FILTERS */}
          <div className="flex flex-wrap gap-3 items-center pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                From:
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
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto rounded-2xl shadow-2xs bg-white border border-slate-200">
          <table className="min-w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                <th
                  className="px-4 py-3.5 cursor-pointer font-bold select-none"
                  onClick={() => handleSort("id")}
                >
                  Invoice ID{getSortIcon("id")}
                </th>

                <th
                  className="px-4 py-3.5 cursor-pointer font-bold select-none"
                  onClick={() => handleSort("amount")}
                >
                  Amount{getSortIcon("amount")}
                </th>

                <th
                  className="px-4 py-3.5 cursor-pointer font-bold select-none"
                  onClick={() => handleSort("currency")}
                >
                  Currency{getSortIcon("currency")}
                </th>

                <th
                  className="px-4 py-3.5 cursor-pointer font-bold select-none"
                  onClick={() => handleSort("status")}
                >
                  Status{getSortIcon("status")}
                </th>

                <th
                  className="px-4 py-3.5 cursor-pointer font-bold select-none"
                  onClick={() => handleSort("createdAt")}
                >
                  Created{getSortIcon("createdAt")}
                </th>

                <th className="px-4 py-3.5 font-bold">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {paginated.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/80 transition">
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#0A1628]">
                    {inv.id}
                  </td>

                  <td className="px-4 py-3.5 font-extrabold text-[#0A1628] whitespace-nowrap">
                    {inv.amount.toLocaleString()}
                  </td>

                  <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                    {inv.currency}
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                        inv.status === "PAID"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : inv.status === "OVERDUE"
                          ? "bg-red-50 text-red-700 border-red-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                    {inv.createdAt
                      ? new Date(inv.createdAt).toLocaleDateString()
                      : "—"}
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelected(inv)}
                      className="px-3.5 py-1.5 bg-[#0A1628] text-white rounded-full hover:bg-slate-800 text-xs font-bold transition"
                    >
                      View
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
                Invoice Record
              </div>
              <h2 className="text-2xl font-extrabold text-[#0A1628] m-0">
                Invoice Details
              </h2>

              <div className="space-y-2.5 text-sm text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <p className="m-0 break-all">
                  <strong className="text-[#0A1628]">Invoice ID:</strong>{" "}
                  <span className="font-mono text-xs">{selected.id}</span>
                </p>

                <p className="m-0">
                  <strong className="text-[#0A1628]">Amount:</strong>{" "}
                  <span className="font-extrabold text-[#0A1628]">
                    {selected.amount.toLocaleString()} {selected.currency}
                  </span>
                </p>

                <p className="m-0">
                  <strong className="text-[#0A1628]">Status:</strong>{" "}
                  {selected.status}
                </p>

                <p className="m-0">
                  <strong className="text-[#0A1628]">Created:</strong>{" "}
                  {selected.createdAt
                    ? new Date(selected.createdAt).toLocaleDateString()
                    : "—"}
                </p>

                <p className="m-0">
                  <strong className="text-[#0A1628]">Paid:</strong>{" "}
                  {selected.paidAt
                    ? new Date(selected.paidAt).toLocaleDateString()
                    : "Not Paid"}
                </p>

                <p className="m-0">
                  <strong className="text-[#0A1628]">Description:</strong>{" "}
                  {selected.description || "—"}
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