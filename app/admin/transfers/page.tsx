"use client";

import { useEffect, useState } from "react";

interface TransferPayment {
  id: number;
  plan: string;
  amount: number;
  licenses: number;
  email: string;
  company: string;
  proof_url: string;
  status: string;
  created_at: string;
}

export default function AdminTransfersPage() {
  const [transfers, setTransfers] = useState<TransferPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);

  async function loadTransfers() {
    setLoading(true);
    const res = await fetch("/api/admin/transfers");
    const json = await res.json();
    setTransfers(json.transfers || []);
    setLoading(false);
  }

  useEffect(() => {
    loadTransfers();
  }, []);

  async function approve(id: number) {
    setProcessingId(id);
    await fetch(`/api/admin/transfers/${id}/approve`, { method: "POST" });
    setProcessingId(null);
    loadTransfers();
  }

  async function reject(id: number) {
    setProcessingId(id);
    await fetch(`/api/admin/transfers/${id}/reject`, { method: "POST" });
    setProcessingId(null);
    loadTransfers();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Billing Administration
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Transfer <span className="text-[#2563EB]">Payments</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Approve or reject bank transfer submissions.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Submissions:</span>
            <span>{loading ? "…" : transfers.length}</span>
          </div>
        </div>

        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading...
          </div>
        )}

        {!loading && transfers.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs text-center">
            No transfer payments found.
          </div>
        )}

        <div className="space-y-4">
          {!loading &&
            transfers.map((t) => (
              <div
                key={t.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-2xs hover:border-slate-300 transition flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4"
              >
                <div className="space-y-1">
                  <p className="text-base font-extrabold text-[#0A1628] m-0">
                    {t.company} — {t.email}
                  </p>
                  <p className="text-xs font-semibold text-slate-600 m-0">
                    {t.plan} • {t.licenses} license(s)
                  </p>
                  <p className="text-sm font-extrabold text-[#0A1628] m-0">
                    ₦{t.amount.toLocaleString()}
                  </p>
                  <div className="pt-1">
                    <a
                      href={t.proof_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-bold text-[#2563EB] hover:underline"
                    >
                      View Proof
                    </a>
                  </div>
                </div>

                {t.status === "PENDING" ? (
                  <div className="flex flex-wrap gap-2 self-start sm:self-center">
                    <button
                      type="button"
                      onClick={() => approve(t.id)}
                      disabled={processingId === t.id}
                      className="px-4 py-2 rounded-full bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition disabled:opacity-50 shadow-2xs"
                    >
                      {processingId === t.id ? "Processing..." : "Approve"}
                    </button>
                    <button
                      type="button"
                      onClick={() => reject(t.id)}
                      disabled={processingId === t.id}
                      className="px-4 py-2 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-bold hover:bg-red-100 transition disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <span
                    className={`px-3.5 py-1 rounded-full text-xs font-bold border self-start sm:self-center ${
                      t.status === "APPROVED"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}
                  >
                    {t.status}
                  </span>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}