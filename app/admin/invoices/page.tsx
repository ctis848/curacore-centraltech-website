"use client";

import { useEffect, useState } from "react";

interface InvoiceItem {
  path: string;
  created_at: string;
}

export default function AdminInvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadInvoices() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/invoices");
      const json = await res.json();
      setInvoices(json.invoices || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInvoices();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Billing Archive
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Invoices <span className="text-[#2563EB]">Registry</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              All generated PDF invoices.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Invoices:</span>
            <span>{invoices.length}</span>
          </div>
        </div>

        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading...
          </div>
        )}

        {!loading && invoices.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            No invoices found.
          </div>
        )}

        {!loading && invoices.length > 0 && (
          <div className="space-y-4">
            {invoices.map((inv, i) => (
              <div
                key={i}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs hover:border-blue-300 transition flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4"
              >
                <div>
                  <p className="font-mono text-sm font-bold text-[#0A1628] m-0 break-all">
                    {inv.path}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 m-0">
                    {new Date(inv.created_at).toLocaleString()}
                  </p>
                </div>

                <a
                  href={inv.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 transition shrink-0"
                >
                  View PDF
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}