"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function ClientServiceRequests() {
  const supabase = supabaseBrowser();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState<any[]>([]);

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
        .from("ServiceRequests")
        .select("*")
        .eq("email", session.user.email)
        .order("created_at", { ascending: false });

      setRequests(data || []);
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
              CentralCore Support Portal
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              My Service <span className="text-[#2563EB]">Requests</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Track all your on‑site support requests and current statuses.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Requests:</span>
            <span>{loading ? "…" : requests.length}</span>
          </div>
        </div>

        {/* BODY */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs">
          {loading ? (
            <p className="text-center text-sm text-slate-600 m-0">
              Loading...
            </p>
          ) : requests.length === 0 ? (
            <p className="text-center text-sm text-slate-500 m-0">
              No service requests yet.
            </p>
          ) : (
            <div className="space-y-4">
              {requests.map((req) => {
                const normalizedStatus = String(req.status || "").toUpperCase();
                const statusBadge =
                  normalizedStatus === "RESOLVED" ||
                  normalizedStatus === "COMPLETED" ||
                  normalizedStatus === "APPROVED"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : normalizedStatus === "REJECTED" ||
                      normalizedStatus === "CANCELLED"
                    ? "bg-red-50 text-red-700 border-red-200"
                    : "bg-amber-50 text-amber-800 border-amber-200";

                return (
                  <div
                    key={req.id}
                    className="p-5 sm:p-6 bg-slate-50 rounded-2xl shadow-2xs border border-slate-200 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <h2 className="text-lg font-extrabold text-[#0A1628] m-0">
                        {req.serviceType}
                      </h2>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${statusBadge}`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <p className="text-sm text-slate-700 m-0">
                      {req.description}
                    </p>

                    <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-slate-600">
                      <p className="m-0">
                        <strong className="text-[#0A1628]">Location:</strong>{" "}
                        {req.location}
                      </p>
                      <p className="m-0">
                        <strong className="text-[#0A1628]">Date:</strong>{" "}
                        {new Date(req.created_at).toLocaleString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}