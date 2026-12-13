"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { PaymentRow } from "@/types/admin";

interface PageProps {
  params: { id: string };
}

export default function PaymentDetails({ params }: PageProps) {
  const supabase = supabaseBrowser();
  const [payment, setPayment] = useState<PaymentRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const id = params.id;

  useEffect(() => {
    loadPayment();
  }, [id]);

  async function loadPayment() {
    setLoading(true);
    try {
      const { data } = await supabase
        .from("Payment")
        .select("*")
        .eq("id", id)
        .single();

      setPayment(data);
    } finally {
      setLoading(false);
    }
  }

  async function markPaid() {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/payments/${id}/mark-paid`, {
        method: "POST",
      });

      const json = await res.json();
      alert(json.message);

      if (json.success) {
        await loadPayment();
      }
    } finally {
      setSubmitting(false);
    }
  }

  function getStatusBadge(status?: string | null) {
    const normalized = (status || "").toUpperCase();
    if (normalized === "PAID" || normalized === "SUCCESS") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (normalized === "PENDING") {
      return "bg-amber-50 text-amber-800 border-amber-200";
    }
    if (normalized === "FAILED" || normalized === "REJECTED") {
      return "bg-red-50 text-red-700 border-red-200";
    }
    return "bg-slate-100 text-slate-700 border-slate-200";
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading payment details...
        </div>
      </div>
    );
  }

  if (!payment) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white border border-red-200 rounded-2xl p-8 text-sm text-red-700 font-semibold shadow-2xs space-y-4">
          <p className="m-0">Payment not found.</p>
          <Link
            href="/admin/payments"
            className="inline-flex items-center px-4 py-2 rounded-full bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 transition"
          >
            ← Back to Payments
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-3xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Billing Record
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Payment <span className="text-[#2563EB]">Details</span>
            </h1>
            <p className="text-xs font-mono text-slate-500 mt-1 m-0">
              ID: {id}
            </p>
          </div>

          <Link
            href={`/admin/payments/${id}/timeline`}
            className="inline-flex items-center px-4 py-2 rounded-full border border-slate-300 bg-white text-[#0A1628] text-xs font-bold hover:bg-slate-100 transition self-start sm:self-auto"
          >
            View Timeline →
          </Link>
        </div>

        {/* DETAILS CARD */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 text-sm text-slate-700">
            <p className="m-0">
              <strong className="text-[#0A1628]">Description:</strong>{" "}
              {payment.description || "—"}
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Amount:</strong>{" "}
              <span className="font-extrabold text-[#0A1628]">
                {Number(payment.amount).toLocaleString()} {payment.currency}
              </span>
            </p>
            <p className="m-0 flex items-center gap-2">
              <strong className="text-[#0A1628]">Status:</strong>
              <span
                className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold border ${getStatusBadge(
                  payment.status
                )}`}
              >
                {payment.status}
              </span>
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Created At:</strong>{" "}
              {payment.createdAt
                ? new Date(payment.createdAt).toLocaleString()
                : "—"}
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Paid At:</strong>{" "}
              {payment.paidAt
                ? new Date(payment.paidAt).toLocaleString()
                : "—"}
            </p>
          </div>

          {payment.status === "PENDING" && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={markPaid}
                disabled={submitting}
                className="px-6 py-3 bg-[#2563EB] text-white text-xs font-bold rounded-full hover:bg-blue-700 disabled:opacity-50 transition shadow-2xs"
              >
                {submitting ? "Updating..." : "Mark as Paid"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}