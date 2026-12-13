"use client";

import { useEffect, useState } from "react";

interface BillingSummary {
  companyName: string;
  companyEmail: string;
  amountDue: number | string;
  nextRenewalDate: string;
  planName: string;
  companyId?: string;
}

interface BillingInvoice {
  invoice_number: string;
  amount: number | string;
  created_at: string;
}

export default function BillingPage() {
  const [loading, setLoading] = useState(true);
  const [billing, setBilling] = useState<BillingSummary | null>(null);
  const [invoices, setInvoices] = useState<BillingInvoice[]>([]);

  useEffect(() => {
    async function loadBilling() {
      setLoading(true);
      try {
        const res = await fetch("/api/client/billing");
        const data = await res.json();

        setBilling(data.billing || null);
        setInvoices(data.invoices || []);
      } finally {
        setLoading(false);
      }
    }

    loadBilling();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-7xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading billing details...
        </div>
      </div>
    );
  }

  if (!billing) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-7xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-500 shadow-2xs">
          No billing information found.
        </div>
      </div>
    );
  }

  const {
    companyName,
    companyEmail,
    amountDue,
    nextRenewalDate,
    planName,
  } = billing;

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Client Billing
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Billing &amp; <span className="text-[#2563EB]">Subscription</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Manage your active subscription plan, upcoming renewal date, and downloadable invoices.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Plan:</span>
            <span>{planName || "—"}</span>
          </div>
        </div>

        {/* Subscription Summary */}
        <div className="bg-white shadow-2xs rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-[#0A1628] m-0">
              Subscription Summary
            </h2>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
              {planName}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Company Name
              </p>
              <p className="text-sm font-bold text-[#0A1628] mt-1.5 m-0">
                {companyName || "—"}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Plan
              </p>
              <p className="text-sm font-bold text-[#0A1628] mt-1.5 m-0">
                {planName || "—"}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Next Renewal Date
              </p>
              <p className="text-sm font-bold text-[#0A1628] mt-1.5 m-0">
                {nextRenewalDate || "—"}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Amount Due
              </p>
              <p className="text-xl font-extrabold text-red-700 mt-1 m-0">
                ₦{Number(amountDue || 0).toLocaleString()}
              </p>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => window.open("/client/renew-annual", "_blank")}
              className="px-6 py-3 bg-[#0A1628] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-slate-800 transition"
            >
              Renew Subscription
            </button>
          </div>
        </div>

        {/* Invoice History */}
        <div className="bg-white shadow-2xs rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold text-[#0A1628] m-0">
              Invoice History
            </h2>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
              {invoices.length} {invoices.length === 1 ? "Invoice" : "Invoices"}
            </span>
          </div>

          {invoices.length === 0 ? (
            <p className="text-sm text-slate-500 m-0">No invoices found.</p>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full border-collapse text-sm text-left">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                    <th className="px-4 py-3.5 font-bold">Invoice #</th>
                    <th className="px-4 py-3.5 font-bold">Amount</th>
                    <th className="px-4 py-3.5 font-bold">Date</th>
                    <th className="px-4 py-3.5 font-bold text-center">
                      Download
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {invoices.map((inv, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition">
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#0A1628]">
                        {inv.invoice_number}
                      </td>
                      <td className="px-4 py-3.5 font-extrabold text-[#0A1628] whitespace-nowrap">
                        ₦{Number(inv.amount).toLocaleString()}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {inv.created_at}
                      </td>
                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            window.open(
                              `/api/invoice/generate?invoiceNumber=${encodeURIComponent(
                                inv.invoice_number
                              )}&companyName=${encodeURIComponent(
                                companyName || ""
                              )}&companyEmail=${encodeURIComponent(
                                companyEmail || ""
                              )}&amount=${encodeURIComponent(
                                String(inv.amount)
                              )}&planName=${encodeURIComponent(
                                planName || ""
                              )}&createdDate=${encodeURIComponent(
                                inv.created_at
                              )}&dueDate=${encodeURIComponent(
                                inv.created_at
                              )}`,
                              "_blank"
                            )
                          }
                          className="px-4 py-2 bg-[#2563EB] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-blue-700 transition"
                        >
                          Download
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}