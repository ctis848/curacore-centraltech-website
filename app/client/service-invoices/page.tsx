"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function ClientServiceInvoices() {
  const supabase = supabaseBrowser();
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user) {
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("ServiceInvoices")
        .select("*, ServiceRequests(*)")
        .eq("ServiceRequests.email", session.user.email)
        .order("created_at", { ascending: false });

      setInvoices(data || []);
      setLoading(false);
    })();
  }, [supabase]);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Service Billing
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Service <span className="text-[#2563EB]">Invoices</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              View and pay your service invoices.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Invoices:</span>
            <span>{loading ? "…" : invoices.length}</span>
          </div>
        </div>

        {/* BODY */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs">
          {loading ? (
            <p className="text-center text-sm text-slate-600 m-0">
              Loading...
            </p>
          ) : invoices.length === 0 ? (
            <p className="text-center text-sm text-slate-500 m-0">
              No invoices found.
            </p>
          ) : (
            <div className="space-y-4">
              {invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-5 sm:p-6 bg-slate-50 rounded-2xl shadow-2xs border border-slate-200 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <h2 className="text-lg font-extrabold text-[#0A1628] m-0">
                      Invoice #{inv.id}
                    </h2>
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${
                        inv.paid
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-amber-50 text-amber-800 border-amber-200"
                      }`}
                    >
                      {inv.paid ? "PAID" : "UNPAID"}
                    </span>
                  </div>

                  {inv.ServiceRequests?.serviceType && (
                    <p className="text-sm font-semibold text-slate-700 m-0">
                      {inv.ServiceRequests.serviceType}
                    </p>
                  )}

                  <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-slate-600">
                    <p className="m-0">
                      <strong className="text-[#0A1628]">Total:</strong>{" "}
                      <span className="font-extrabold text-[#0A1628]">
                        ₦{Number(inv.total).toLocaleString()}
                      </span>
                    </p>
                    <p className="m-0">
                      <strong className="text-[#0A1628]">Date:</strong>{" "}
                      {new Date(inv.created_at).toLocaleString()}
                    </p>
                  </div>

                  {!inv.paid && (
                    <div className="pt-2">
                      <a
                        href={`/service/payment/callback?reference=${inv.reference}`}
                        className="inline-block bg-[#2563EB] text-white px-6 py-2.5 rounded-full text-xs font-bold shadow-2xs hover:bg-blue-700 transition"
                      >
                        Pay Now
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}