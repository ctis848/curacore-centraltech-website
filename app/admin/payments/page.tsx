"use client";

import { useEffect, useMemo, useState } from "react";

import Analytics from "@/components/payments/analytics";
import FiltersSidebar from "@/components/payments/filters";
import TimelineDrawer from "@/components/payments/timeline";
import UserDrawer from "@/components/payments/user";
import ViewPaymentModal from "@/components/payments/modal";
import ExportBar from "@/components/payments/export";

export type PaymentRow = {
  id: string;
  userid: string | null;
  email: string | null;
  reference: string | null;
  amount: number;
  currency: string | null;
  status: string | null;
  gateway: string | null;
  channel: string | null;
  invoice_id: string | null;
  created_at: string | null;
  admin_notes?: string | null;

  // NEW FIELDS FOR BUY PAGE + LICENSE LOGIC
  clientId?: string | null;
  clientCompanyName?: string | null;
  paymentType?: string | null; // e.g. NEW_LICENSE_PURCHASE, ANNUAL_RENEWAL, ADDITIONAL_LICENSE
  plan?: string | null; // starter, pro, enterprise
  quantity?: number | null; // number of licenses in this payment
  licenseCount?: number | null; // licenses actually created/affected
  isNewClient?: boolean | null; // true if this payment created a new client
};

export type UserDetails = {
  id: string;
  email: string;
  created_at?: string | null;
};

export type TimelineEvent = {
  id: string;
  payment_id: string;
  event_type: string;
  message: string | null;
  created_at: string;
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [gatewayFilter, setGatewayFilter] = useState<string>("ALL");
  const [channelFilter, setChannelFilter] = useState<string>("ALL");

  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  const [minAmount, setMinAmount] = useState<string>("");
  const [maxAmount, setMaxAmount] = useState<string>("");

  const [filtersOpen, setFiltersOpen] = useState(false);

  const [sortField, setSortField] = useState<keyof PaymentRow>("created_at");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  const [page, setPage] = useState(1);
  const pageSize = 20;

  const [selectedPayment, setSelectedPayment] = useState<PaymentRow | null>(null);
  const [viewOpen, setViewOpen] = useState(false);

  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);

  const [timelineOpen, setTimelineOpen] = useState(false);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    setLoading(true);

    try {
      const res = await fetch("/api/admin/payments/list", {
        method: "GET",
        credentials: "include",
      });

      const json = await res.json();

      if (!res.ok) {
        console.error("Payment fetch error:", json.error);
        setLoading(false);
        return;
      }

      // Expecting backend to start returning extended fields gradually
      setPayments(json.data || []);
    } catch (err) {
      console.error("Network error:", err);
    }

    setLoading(false);
    setPage(1);
  }

  function handleSort(field: keyof PaymentRow) {
    if (sortField === field) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  }

  function getSortIcon(field: keyof PaymentRow) {
    if (sortField !== field) return "";
    return sortDir === "asc" ? " ▲" : " ▼";
  }

  function applyDateFilter(created: string | null) {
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

  function applyAmountFilter(amount: number) {
    const min = minAmount ? Number(minAmount) : null;
    const max = maxAmount ? Number(maxAmount) : null;
    if (min !== null && amount < min) return false;
    if (max !== null && amount > max) return false;
    return true;
  }

  function setPresetDays(days: number) {
    const now = new Date();
    const from = new Date();
    from.setDate(now.getDate() - days);
    setDateFrom(from.toISOString().slice(0, 10));
    setDateTo(now.toISOString().slice(0, 10));
  }

  function setPresetThisMonth() {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth(), 1);
    const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setDateFrom(from.toISOString().slice(0, 10));
    setDateTo(to.toISOString().slice(0, 10));
  }

  function setPresetThisYear() {
    const now = new Date();
    const from = new Date(now.getFullYear(), 0, 1);
    const to = new Date(now.getFullYear(), 11, 31);
    setDateFrom(from.toISOString().slice(0, 10));
    setDateTo(to.toISOString().slice(0, 10));
  }

  const processed = useMemo(() => {
    let rows = [...payments];

    const s = search.toLowerCase();

    rows = rows.filter((p) => {
      const matchesSearch =
        (p.id ?? "").toLowerCase().includes(s) ||
        (p.invoice_id ?? "").toLowerCase().includes(s) ||
        (p.email ?? "").toLowerCase().includes(s) ||
        (p.reference ?? "").toLowerCase().includes(s) ||
        (p.gateway ?? "").toLowerCase().includes(s) ||
        (p.channel ?? "").toLowerCase().includes(s) ||
        (p.status ?? "").toLowerCase().includes(s) ||
        (p.clientCompanyName ?? "").toLowerCase().includes(s) ||
        (p.paymentType ?? "").toLowerCase().includes(s);

      const matchesStatus =
        statusFilter === "ALL" ||
        (p.status ?? "").toLowerCase() === statusFilter.toLowerCase();

      const matchesGateway =
        gatewayFilter === "ALL" ||
        (p.gateway ?? "").toLowerCase() === gatewayFilter.toLowerCase();

      const matchesChannel =
        channelFilter === "ALL" ||
        (p.channel ?? "").toLowerCase() === channelFilter.toLowerCase();

      const matchesDate = applyDateFilter(p.created_at);
      const matchesAmount = applyAmountFilter(p.amount);

      return (
        matchesSearch &&
        matchesStatus &&
        matchesGateway &&
        matchesChannel &&
        matchesDate &&
        matchesAmount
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
    payments,
    search,
    statusFilter,
    gatewayFilter,
    channelFilter,
    dateFrom,
    dateTo,
    minAmount,
    maxAmount,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.ceil(processed.length / pageSize) || 1;
  const currentPage = Math.min(page, totalPages);
  const paginated = processed.slice(
    (currentPage - 1) * pageSize,
    (currentPage - 1) * pageSize + pageSize
  );

  const uniqueStatuses = Array.from(
    new Set(payments.map((p) => p.status).filter(Boolean))
  ) as string[];

  const uniqueGateways = Array.from(
    new Set(payments.map((p) => p.gateway).filter(Boolean))
  ) as string[];

  const uniqueChannels = Array.from(
    new Set(payments.map((p) => p.channel).filter(Boolean))
  ) as string[];

  function totalAmount() {
    return processed.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  }

  // LICENSE + CLIENT METRICS (from payments metadata)
  const licenseMetrics = useMemo(() => {
    const successful = processed.filter(
      (p) => (p.status || "").toLowerCase() === "success"
    );

    const totalLicensesFromPayments = successful.reduce((sum, p) => {
      const count =
        (p.licenseCount ?? null) !== null
          ? Number(p.licenseCount)
          : p.quantity
          ? Number(p.quantity)
          : 0;
      return sum + (isNaN(count) ? 0 : count);
    }, 0);

    const clientIds = new Set(
      successful.map((p) => p.clientId).filter((id): id is string => !!id)
    );

    const newClientIds = new Set(
      successful
        .filter((p) => p.isNewClient)
        .map((p) => p.clientId)
        .filter((id): id is string => !!id)
    );

    const buyPagePayments = successful.filter(
      (p) =>
        (p.paymentType || "").toUpperCase() === "NEW_LICENSE_PURCHASE" ||
        (p.paymentType || "").toUpperCase() === "BUY_LICENSE"
    );

    const renewalPayments = successful.filter(
      (p) =>
        (p.paymentType || "").toUpperCase() === "ANNUAL_RENEWAL" ||
        (p.paymentType || "").toUpperCase() === "RENEWAL"
    );

    return {
      totalLicensesFromPayments,
      totalSuccessfulPayments: successful.length,
      totalClients: clientIds.size,
      totalNewClients: newClientIds.size,
      totalBuyPayments: buyPagePayments.length,
      totalRenewalPayments: renewalPayments.length,
    };
  }, [processed]);

  async function openUserDrawer(userid: string | null) {
    if (!userid) return;

    try {
      const res = await fetch(`/api/admin/payments/user?userid=${userid}`);
      const json = await res.json();

      if (res.ok && json.data) {
        setUserDetails(json.data);
        setUserDrawerOpen(true);
      }
    } catch (err) {
      console.error("User fetch error:", err);
    }
  }

  async function openTimeline(paymentId: string) {
    try {
      const res = await fetch(
        `/api/admin/payments/timeline?payment_id=${paymentId}`
      );
      const json = await res.json();

      if (res.ok) {
        setTimelineEvents(json.data || []);
        setTimelineOpen(true);
      }
    } catch (err) {
      console.error("Timeline fetch error:", err);
    }
  }

  async function saveAdminNotes(paymentId: string, notes: string) {
    try {
      const res = await fetch("/api/admin/payments/update-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentId, notes }),
      });

      const json = await res.json();

      if (res.ok) {
        setPayments((prev) =>
          prev.map((p) =>
            p.id === paymentId ? { ...p, admin_notes: notes } : p
          )
        );
      } else {
        console.error("Failed to update notes:", json.error);
      }
    } catch (err) {
      console.error("Network error:", err);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Billing &amp; Settlements
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Payments <span className="text-[#2563EB]">Ledger</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Track license purchases, renewals, payment channels, invoices, and transaction timelines.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Filtered Records:</span>
            <span>{processed.length}</span>
          </div>
        </div>

        {/* Existing analytics (count + amount) */}
        <Analytics totalCount={processed.length} totalAmount={totalAmount()} />

        {/* LICENSE + CLIENT SUMMARY BAR */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs hover:border-blue-300 transition">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider m-0">
                Total Licenses (successful payments)
              </p>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Licenses
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              {licenseMetrics.totalLicensesFromPayments.toLocaleString()}
            </p>
            <p className="text-xs text-slate-500 mt-1.5 m-0">
              Sum of licenseCount / quantity on successful payments
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs hover:border-blue-300 transition">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider m-0">
                Clients (New / Total)
              </p>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200">
                Clients
              </span>
            </div>
            <p className="mt-3 text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              {licenseMetrics.totalNewClients}{" "}
              <span className="text-sm font-semibold text-slate-500">
                / {licenseMetrics.totalClients}
              </span>
            </p>
            <p className="text-xs text-slate-500 mt-1.5 m-0">
              Based on clientId + isNewClient from payments
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs hover:border-blue-300 transition">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider m-0">
                Buy vs Renewal Payments
              </p>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-[#0A1628] border border-slate-200">
                Mix
              </span>
            </div>
            <p className="mt-3 text-lg font-extrabold text-[#0A1628] m-0">
              Buy:{" "}
              <span className="text-[#2563EB]">
                {licenseMetrics.totalBuyPayments}
              </span>{" "}
              &middot; Renewal:{" "}
              <span className="text-[#0A1628]">
                {licenseMetrics.totalRenewalPayments}
              </span>
            </p>
            <p className="text-xs text-slate-500 mt-1.5 m-0">
              Classified via paymentType (NEW_LICENSE_PURCHASE / ANNUAL_RENEWAL)
            </p>
          </div>
        </div>

        {/* SEARCH & FILTER TRIGGER */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-wrap gap-3 items-center">
          <input
            type="text"
            placeholder="Search by ID, email, reference, invoice, client, type..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2.5 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl flex-1 min-w-[220px] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
          />

          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="px-5 py-2.5 bg-[#0A1628] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-slate-800 transition"
          >
            Filters
          </button>
        </div>

        <ExportBar payments={processed} />

        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading payments…
          </div>
        )}

        {!loading && processed.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            No payments found.
          </div>
        )}

        {!loading && processed.length > 0 && (
          <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-2xs">
            <table className="min-w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th
                    className="px-4 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("created_at")}
                  >
                    Created{getSortIcon("created_at")}
                  </th>
                  <th
                    className="px-4 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("amount")}
                  >
                    Amount{getSortIcon("amount")}
                  </th>
                  <th className="px-4 py-3.5 font-bold">Email</th>
                  <th className="px-4 py-3.5 font-bold">Client</th>
                  <th
                    className="px-4 py-3.5 cursor-pointer font-bold select-none"
                    onClick={() => handleSort("reference")}
                  >
                    Reference{getSortIcon("reference")}
                  </th>
                  <th className="px-4 py-3.5 font-bold">Status</th>
                  <th className="px-4 py-3.5 font-bold">Gateway</th>
                  <th className="px-4 py-3.5 font-bold">Channel</th>
                  <th className="px-4 py-3.5 font-bold">Type</th>
                  <th className="px-4 py-3.5 font-bold">Licenses</th>
                  <th className="px-4 py-3.5 font-bold">Invoice</th>
                  <th className="px-4 py-3.5 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {paginated.map((p) => {
                  const licenseCountDisplay =
                    (p.licenseCount ?? null) !== null
                      ? p.licenseCount
                      : p.quantity ?? null;

                  const statusLower = (p.status || "").toLowerCase();

                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50/80 transition"
                    >
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {p.created_at
                          ? new Date(p.created_at).toLocaleString()
                          : "—"}
                      </td>

                      <td className="px-4 py-3.5 font-extrabold text-[#0A1628] whitespace-nowrap">
                        ₦{Number(p.amount).toLocaleString()}
                      </td>

                      <td className="px-4 py-3.5 text-slate-700">
                        {p.email || (
                          <span className="text-slate-400 italic">No email</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        {p.clientCompanyName ? (
                          <span className="font-bold text-[#0A1628]">
                            {p.clientCompanyName}
                          </span>
                        ) : p.clientId ? (
                          <span className="font-mono text-xs text-slate-500">
                            {p.clientId}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">
                            No client
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 font-mono text-xs text-slate-800 break-all">
                        {p.reference || "—"}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold border ${
                            statusLower === "success"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : statusLower === "failed"
                              ? "bg-red-50 text-red-700 border-red-200"
                              : "bg-slate-100 text-slate-700 border-slate-200"
                          }`}
                        >
                          {p.status || "UNKNOWN"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {p.gateway || "—"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {p.channel || "—"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {p.paymentType ? (
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                            {p.paymentType}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {licenseCountDisplay != null ? (
                          <span className="text-xs font-bold text-[#0A1628]">
                            {licenseCountDisplay}{" "}
                            {p.plan && (
                              <span className="text-slate-500 font-medium">
                                ({p.plan})
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">—</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {p.invoice_id ? (
                          <span className="font-mono text-xs text-slate-700">
                            {p.invoice_id}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">
                            No invoice
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 space-x-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPayment(p);
                            setViewOpen(true);
                          }}
                          className="text-xs font-bold text-[#2563EB] hover:underline"
                        >
                          View
                        </button>

                        {p.userid && (
                          <button
                            type="button"
                            onClick={() => openUserDrawer(p.userid)}
                            className="text-xs font-bold text-[#0A1628] hover:underline"
                          >
                            User
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => openTimeline(p.id)}
                          className="text-xs font-bold text-[#2563EB] hover:underline"
                        >
                          Timeline
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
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

        {/* Modals & Drawers */}
        <ViewPaymentModal
          open={viewOpen}
          payment={selectedPayment}
          onClose={() => setViewOpen(false)}
          onSaveNotes={saveAdminNotes}
        />

        <UserDrawer
          open={userDrawerOpen}
          user={userDetails}
          onClose={() => setUserDrawerOpen(false)}
        />

        <TimelineDrawer
          open={timelineOpen}
          events={timelineEvents}
          onClose={() => setTimelineOpen(false)}
        />

        <FiltersSidebar
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          gatewayFilter={gatewayFilter}
          setGatewayFilter={setGatewayFilter}
          channelFilter={channelFilter}
          setChannelFilter={setChannelFilter}
          uniqueStatuses={uniqueStatuses}
          uniqueGateways={uniqueGateways}
          uniqueChannels={uniqueChannels}
          dateFrom={dateFrom}
          setDateFrom={setDateFrom}
          dateTo={dateTo}
          setDateTo={setDateTo}
          minAmount={minAmount}
          setMinAmount={setMinAmount}
          maxAmount={maxAmount}
          setMaxAmount={setMaxAmount}
          setPresetDays={setPresetDays}
          setPresetThisMonth={setPresetThisMonth}
          setPresetThisYear={setPresetThisYear}
        />
      </div>
    </div>
  );
}