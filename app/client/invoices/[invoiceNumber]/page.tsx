"use client";

import { useEffect, useState } from "react";

interface InvoicePreviewData {
  invoice_number: string;
  company_name?: string;
  company_email?: string;
  amount?: number | string;
  plan_name?: string;
  created_at?: string;
  due_date?: string;
  html?: string;
}

export default function InvoicePreview({ params }: any) {
  const { invoiceNumber } = params;
  const [invoice, setInvoice] = useState<InvoicePreviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInvoice() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/invoice/get?invoiceNumber=${encodeURIComponent(invoiceNumber)}`
        );
        const data = await res.json();
        setInvoice(data.invoice || null);
      } finally {
        setLoading(false);
      }
    }
    if (invoiceNumber) {
      loadInvoice();
    } else {
      setLoading(false);
    }
  }, [invoiceNumber]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading invoice...
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white border border-red-200 rounded-2xl p-8 text-sm text-red-700 font-semibold shadow-2xs">
          Invoice not found.
        </div>
      </div>
    );
  }

  const pdfUrl = `/api/invoice/generate?invoiceNumber=${encodeURIComponent(
    invoice.invoice_number || ""
  )}&companyName=${encodeURIComponent(
    invoice.company_name || ""
  )}&companyEmail=${encodeURIComponent(
    invoice.company_email || ""
  )}&amount=${encodeURIComponent(
    String(invoice.amount ?? "")
  )}&planName=${encodeURIComponent(
    invoice.plan_name || ""
  )}&createdDate=${encodeURIComponent(
    invoice.created_at || ""
  )}&dueDate=${encodeURIComponent(invoice.due_date || "")}`;

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-4xl mx-auto bg-white border border-slate-200 shadow-2xs rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Billing Document
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Invoice{" "}
              <span className="text-[#2563EB]">#{invoice.invoice_number}</span>
            </h1>
          </div>

          {invoice.company_name && (
            <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200 self-start sm:self-auto">
              {invoice.company_name}
            </span>
          )}
        </div>

        <div
          className="border border-slate-200 p-6 rounded-2xl bg-slate-50 text-slate-800 overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: invoice.html || "" }}
        />

        <div className="pt-2 flex flex-wrap gap-3.5">
          <button
            type="button"
            onClick={() => window.open(pdfUrl, "_blank")}
            className="px-6 py-3 bg-[#2563EB] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-blue-700 transition"
          >
            Download PDF
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-6 py-3 bg-[#0A1628] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-slate-800 transition"
          >
            Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
}