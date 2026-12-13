"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

type InvoicePayRow = {
  id: string;
  amount: number;
  currency: string | null;
  status: string;
  email: string | null;
  userId: string;
};

export default function PayInvoicePage() {
  const supabase = supabaseBrowser();
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [invoice, setInvoice] = useState<InvoicePayRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Extract ID safely once
  const invoiceId = params?.id ?? null;

  useEffect(() => {
    const load = async () => {
      try {
        if (!invoiceId) {
          setNotFound(true);
          return;
        }

        // Fetch invoice
        const { data, error } = await supabase
          .from("Invoice")
          .select("id,amount,currency,status,email,userId")
          .eq("id", invoiceId)
          .single();

        if (error || !data) {
          console.error("Invoice fetch error:", error);
          setNotFound(true);
          return;
        }

        // Ensure invoice belongs to logged-in user
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user || user.id !== data.userId) {
          router.push("/auth/client/login");
          return;
        }

        setInvoice(data as InvoicePayRow);
      } catch (err) {
        console.error("Unexpected invoice error:", err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [invoiceId, router, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading invoice…
        </div>
      </div>
    );
  }

  if (notFound || !invoice) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-4">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
            Not Found
          </span>
          <h1 className="text-2xl font-extrabold text-[#0A1628] m-0">
            Invoice Not Found
          </h1>
          <p className="text-sm text-slate-600 m-0">
            This invoice does not exist or is not accessible.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => router.push("/client/invoice-history")}
              className="rounded-full bg-[#0A1628] px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition shadow-2xs"
            >
              Back to Invoices
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handlePay = async () => {
    window.location.href = `/api/payments/checkout?invoiceId=${invoice.id}`;
  };

  const statusBadgeClass =
    invoice.status === "PAID"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : invoice.status === "OVERDUE"
      ? "bg-red-50 text-red-700 border-red-200"
      : "bg-amber-50 text-amber-800 border-amber-200";

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xs">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Checkout
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
            Pay <span className="text-[#2563EB]">Invoice</span>
          </h1>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5 space-y-3 text-sm text-slate-700">
            <p className="m-0 break-all">
              <strong className="text-[#0A1628]">Invoice ID:</strong>{" "}
              <span className="font-mono text-xs font-bold text-[#0A1628]">
                {invoice.id}
              </span>
            </p>

            <p className="m-0">
              <strong className="text-[#0A1628]">Amount:</strong>{" "}
              <span className="text-lg font-extrabold text-[#0A1628]">
                {invoice.currency || "₦"}{" "}
                {invoice.amount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                })}
              </span>
            </p>

            <p className="m-0 flex items-center gap-2">
              <strong className="text-[#0A1628]">Status:</strong>
              <span
                className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold border ${statusBadgeClass}`}
              >
                {invoice.status}
              </span>
            </p>
          </div>

          {invoice.status === "PAID" ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
              This invoice is already paid.
            </div>
          ) : (
            <button
              type="button"
              onClick={handlePay}
              className="rounded-full bg-[#2563EB] px-6 py-3 text-xs font-bold text-white hover:bg-blue-700 transition shadow-2xs"
            >
              Proceed to Payment
            </button>
          )}
        </div>
      </div>
    </div>
  );
}