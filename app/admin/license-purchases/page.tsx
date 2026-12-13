"use client";

import { useEffect, useState } from "react";

interface PurchaseRecord {
  id: number;
  clientId: number;
  plan: string;
  quantity: number;
  amount: number;
  reference: string;
  channel: string;
  created_at: string;
}

export default function AdminLicensePurchasesPage() {
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadPurchases() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/license-purchases");
      const json = await res.json();
      setPurchases(json.purchases || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPurchases();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Revenue
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              License <span className="text-[#2563EB]">Purchases</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              All license purchases from card, transfer &amp; DVA.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Purchases:</span>
            <span>{purchases.length}</span>
          </div>
        </div>

        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading...
          </div>
        )}

        {!loading && purchases.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            No purchases found.
          </div>
        )}

        {!loading && purchases.length > 0 && (
          <div className="space-y-4">
            {purchases.map((p) => (
              <div
                key={p.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs hover:border-blue-300 transition flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4"
              >
                <div>
                  <p className="text-lg font-bold text-[#0A1628] m-0">
                    {p.plan} — {p.quantity} license(s)
                  </p>
                  <p className="text-sm text-slate-600 mt-1 m-0">
                    Ref: <span className="font-mono text-[#0A1628]">{p.reference}</span> &bull;{" "}
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                      {p.channel}
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1.5 m-0">
                    {new Date(p.created_at).toLocaleString()}
                  </p>
                </div>

                <p className="text-xl font-extrabold text-[#0A1628] m-0 shrink-0">
                  ₦{p.amount.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}