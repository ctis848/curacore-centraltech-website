"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type Client = {
  companyname: string;
  email: string;
  phone?: string | null;
  address?: string | null;
};

type LicenseRow = {
  id: string;
  productName: string | null;
  licenseKey: string | null;
  annualFeePercent: number | null;
  renewalduedate: string | null;
  renewalstatus: string | null;
  clientId: string | null;
  Client: Client | null;
  baseFee: number;
  additionalFee: number;
  finalFee: number;
};

export default function AnnualFeesPage() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [rows, setRows] = useState<LicenseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PAID" | "UNPAID">(
    "ALL"
  );
  const [clientFilter, setClientFilter] = useState<string>("ALL");
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  useEffect(() => {
    loadAnnualFees();
  }, []);

  async function loadAnnualFees() {
    setLoading(true);

    const { data, error } = await supabase
      .from("License")
      .select(
        `
        id,
        productName,
        licenseKey,
        annualFeePercent,
        renewalduedate,
        renewalstatus,
        clientId,
        Client:clientId (
          companyname,
          email,
          phone,
          address
        )
      `
      )
      .order("renewalduedate", { ascending: true });

    if (error) {
      console.error("Failed to load licenses:", error);
      setLoading(false);
      return;
    }

    const baseFee = 150000;

    const processed: LicenseRow[] = (data || []).map((license: any) => {
      const percent = license.annualFeePercent || 0;
      const additionalFee = (percent / 100) * baseFee;
      const finalFee = baseFee + additionalFee;

      return {
        ...license,
        baseFee,
        additionalFee,
        finalFee,
      };
    });

    setRows(processed);
    setLoading(false);
  }

  function getUrgencyBadge(date: string | null) {
    if (!date) return "text-slate-700 bg-slate-100 border-slate-200";

    const today = new Date();
    const due = new Date(date);
    const diffDays = Math.ceil(
      (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays < 0) return "text-red-700 bg-red-50 border-red-200";
    if (diffDays <= 7) return "text-amber-800 bg-amber-50 border-amber-200";
    return "text-emerald-700 bg-emerald-50 border-emerald-200";
  }

  function isPaid(status: string | null) {
    if (!status) return false;
    return status.toUpperCase() === "PAID";
  }

  async function togglePaid(row: LicenseRow) {
    const newStatus = isPaid(row.renewalstatus) ? "UNPAID" : "PAID";

    const { error } = await supabase
      .from("License")
      .update({ renewalstatus: newStatus })
      .eq("id", row.id);

    if (error) {
      console.error("Failed to update payment status:", error);
      return;
    }

    setRows((prev) =>
      prev.map((r) =>
        r.id === row.id ? { ...r, renewalstatus: newStatus } : r
      )
    );
  }

  async function sendReminder(row: LicenseRow) {
    alert(
      `Reminder would be sent to ${row.Client?.email || "unknown email"} for ${
        row.Client?.companyname || "Unknown Client"
      }.`
    );
  }

  function exportToCSV() {
    const header = [
      "Client",
      "Email",
      "Product",
      "License Key",
      "Base Fee",
      "Additional Fee",
      "Total Fee",
      "Due Date",
      "Status",
    ];

    const lines = filteredRows.map((row) => [
      row.Client?.companyname || "",
      row.Client?.email || "",
      row.productName || "",
      row.licenseKey || "",
      row.baseFee,
      row.additionalFee,
      row.finalFee,
      row.renewalduedate
        ? new Date(row.renewalduedate).toISOString().split("T")[0]
        : "",
      row.renewalstatus || "",
    ]);

    const csv =
      [header, ...lines]
        .map((line) =>
          line
            .map((value) =>
              typeof value === "string"
                ? `"${value.replace(/"/g, '""')}"`
                : value
            )
            .join(",")
        )
        .join("\n") + "\n";

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "annual_fees.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const clients = useMemo(() => {
    const set = new Set<string>();
    rows.forEach((r) => {
      if (r.Client?.companyname) set.add(r.Client.companyname);
    });
    return Array.from(set).sort();
  }, [rows]);

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      const clientName = row.Client?.companyname || "";
      const email = row.Client?.email || "";
      const product = row.productName || "";
      const key = row.licenseKey || "";

      const text = `${clientName} ${email} ${product} ${key}`.toLowerCase();
      const s = search.toLowerCase();
      if (s && !text.includes(s)) return false;

      if (clientFilter !== "ALL" && clientName !== clientFilter) return false;

      if (statusFilter === "PAID" && !isPaid(row.renewalstatus)) return false;
      if (statusFilter === "UNPAID" && isPaid(row.renewalstatus)) return false;

      if (fromDate) {
        if (!row.renewalduedate) return false;
        if (new Date(row.renewalduedate) < new Date(fromDate)) return false;
      }

      if (toDate) {
        if (!row.renewalduedate) return false;
        if (new Date(row.renewalduedate) > new Date(toDate)) return false;
      }

      return true;
    });
  }, [rows, search, statusFilter, clientFilter, fromDate, toDate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-7xl mx-auto bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
          Loading annual fees…
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Billing
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Annual License <span className="text-[#2563EB]">Fees</span>
            </h1>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Matching Records:</span>
            <span>{filteredRows.length}</span>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-wrap gap-3 items-end">
          <div className="flex flex-col flex-1 min-w-[220px]">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Search
            </label>
            <input
              className="border border-slate-300 bg-white text-[#0A1628] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Client, product, license key…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-col">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Client
            </label>
            <select
              className="border border-slate-300 bg-white text-[#0A1628] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
            >
              <option value="ALL">All clients</option>
              {clients.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Payment status
            </label>
            <select
              className="border border-slate-300 bg-white text-[#0A1628] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "ALL" | "PAID" | "UNPAID")
              }
            >
              <option value="ALL">All</option>
              <option value="PAID">Paid</option>
              <option value="UNPAID">Unpaid</option>
            </select>
          </div>

          <div className="flex flex-col">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Due from
            </label>
            <input
              type="date"
              className="border border-slate-300 bg-white text-[#0A1628] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="flex flex-col">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              Due to
            </label>
            <input
              type="date"
              className="border border-slate-300 bg-white text-[#0A1628] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <button
            type="button"
            onClick={exportToCSV}
            className="ml-auto bg-[#0A1628] text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-slate-800 transition"
          >
            Export CSV
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider text-left">
                <th className="px-4 py-3.5 font-bold">Client</th>
                <th className="px-4 py-3.5 font-bold">Product</th>
                <th className="px-4 py-3.5 font-bold">License Key</th>
                <th className="px-4 py-3.5 font-bold">Base Fee</th>
                <th className="px-4 py-3.5 font-bold">Additional Fee</th>
                <th className="px-4 py-3.5 font-bold">Total Fee</th>
                <th className="px-4 py-3.5 font-bold">Due Date</th>
                <th className="px-4 py-3.5 font-bold">Status</th>
                <th className="px-4 py-3.5 font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredRows.length === 0 && (
                <tr>
                  <td
                    className="p-6 text-center text-slate-500"
                    colSpan={9}
                  >
                    No licenses match your filters.
                  </td>
                </tr>
              )}

              {filteredRows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/80 transition"
                >
                  <td className="px-4 py-3.5 align-top">
                    <div className="font-bold text-[#0A1628]">
                      {row.Client?.companyname || "—"}
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {row.Client?.email || "No email"}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-top text-slate-800">
                    {row.productName || "—"}
                  </td>

                  <td className="px-4 py-3.5 align-top">
                    <code className="text-xs font-mono text-slate-800 bg-slate-100 px-2 py-1 rounded-md">
                      {row.licenseKey || "—"}
                    </code>
                  </td>

                  <td className="px-4 py-3.5 align-top text-slate-700">
                    ₦{row.baseFee.toLocaleString()}
                  </td>

                  <td className="px-4 py-3.5 align-top text-slate-700">
                    ₦{row.additionalFee.toLocaleString()}
                  </td>

                  <td className="px-4 py-3.5 align-top font-extrabold text-[#0A1628]">
                    ₦{row.finalFee.toLocaleString()}
                  </td>

                  <td className="px-4 py-3.5 align-top text-slate-700 whitespace-nowrap">
                    {row.renewalduedate
                      ? new Date(row.renewalduedate).toLocaleDateString()
                      : "—"}
                  </td>

                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <span
                      className={`inline-block px-3 py-1 rounded-full border text-xs font-bold ${getUrgencyBadge(
                        row.renewalduedate
                      )}`}
                    >
                      {row.renewalstatus || "UNKNOWN"}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 align-top space-y-1.5 min-w-[125px]">
                    <button
                      type="button"
                      onClick={() => togglePaid(row)}
                      className={`w-full px-3 py-1.5 rounded-full text-xs font-bold transition ${
                        isPaid(row.renewalstatus)
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : "bg-slate-100 text-[#0A1628] border border-slate-300 hover:bg-slate-200"
                      }`}
                    >
                      {isPaid(row.renewalstatus) ? "Mark Unpaid" : "Mark Paid"}
                    </button>

                    <button
                      type="button"
                      onClick={() => sendReminder(row)}
                      className="w-full px-3 py-1.5 rounded-full text-xs font-bold bg-[#2563EB] text-white hover:bg-blue-700 transition"
                    >
                      Send Reminder
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}