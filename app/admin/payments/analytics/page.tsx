"use client";

import { useEffect, useState } from "react";

export type PaymentRow = {
  id: string;
  amount: number;
  status: string;
  gateway: string;
  created_at: string;
};

export default function AnalyticsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPayments();
  }, []);

  async function loadPayments() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/payments");
      const json = await res.json();

      if (json.success) {
        setPayments(json.data as PaymentRow[]);
      }
    } finally {
      setLoading(false);
    }
  }

  const total = payments.length;
  const success = payments.filter((p) => p.status === "success").length;
  const failed = payments.filter((p) => p.status === "failed").length;

  const paystack = payments.filter((p) => p.gateway === "paystack").length;
  const flutterwave = payments.filter(
    (p) => p.gateway === "flutterwave"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Billing Insights
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Payment <span className="text-[#2563EB]">Analytics</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Transaction totals, payment outcomes, and gateway distribution.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Transactions:</span>
            <span>{loading ? "…" : total}</span>
          </div>
        </div>

        {/* STAT CARDS */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading payment analytics…
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard title="Total Payments" value={total} badge="All" />
            <StatCard
              title="Successful Payments"
              value={success}
              badge="Success"
              badgeClass="bg-emerald-50 text-emerald-700 border-emerald-200"
            />
            <StatCard
              title="Failed Payments"
              value={failed}
              badge="Failed"
              badgeClass="bg-red-50 text-red-700 border-red-200"
            />
            <StatCard
              title="Paystack Payments"
              value={paystack}
              badge="Paystack"
            />
            <StatCard
              title="Flutterwave Payments"
              value={flutterwave}
              badge="Flutterwave"
            />
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  badge,
  badgeClass = "bg-blue-50 text-[#2563EB] border-blue-200",
}: {
  title: string;
  value: number;
  badge?: string;
  badgeClass?: string;
}) {
  return (
    <div className="p-6 bg-white rounded-2xl shadow-2xs border border-slate-200 hover:border-blue-300 transition space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
          {title}
        </p>
        {badge && (
          <span
            className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${badgeClass}`}
          >
            {badge}
          </span>
        )}
      </div>
      <p className="text-3xl font-extrabold text-[#0A1628] m-0">{value}</p>
    </div>
  );
}