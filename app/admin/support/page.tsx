"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { TicketRow } from "@/types/admin";

export default function SupportPage() {
  const supabase = supabaseBrowser();
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTickets();
  }, []);

  async function loadTickets() {
    setLoading(true);

    const { data, error } = await supabase
      .from("Ticket")
      .select("*")
      .order("createdAt", { ascending: false });

    if (!error && data) {
      setTickets(data);
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-6xl mx-auto">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Support Desk
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Support <span className="text-[#2563EB]">Tickets</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Manage incoming client support tickets, priorities, and ticket resolutions.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Tickets:</span>
            <span>{loading ? "…" : tickets.length}</span>
          </div>
        </div>

        {/* EMPTY STATE */}
        {!loading && tickets.length === 0 && (
          <div className="text-sm text-slate-600 bg-white border border-slate-200 p-8 rounded-2xl shadow-2xs text-center">
            No support tickets found.
          </div>
        )}

        {/* LOADING */}
        {loading && (
          <div className="text-sm text-slate-600 bg-white border border-slate-200 p-8 rounded-2xl shadow-2xs text-center">
            Loading tickets…
          </div>
        )}

        {/* TICKETS LIST */}
        <div className="space-y-4">
          {!loading &&
            tickets.map((t) => (
              <a
                key={t.id}
                href={`/admin/support/${t.id}`}
                className="block bg-white border border-slate-200 rounded-2xl shadow-2xs hover:border-slate-300 hover:bg-slate-50/60 transition p-5 sm:p-6"
              >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                  <p className="text-lg font-extrabold text-[#0A1628] m-0">
                    {t.subject}
                  </p>

                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-auto ${
                      t.status?.toUpperCase() === "OPEN"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : t.status?.toUpperCase() === "PENDING"
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}
                  >
                    {t.status}
                  </span>
                </div>

                <p className="text-sm text-slate-600 mt-2 m-0">
                  Priority:{" "}
                  <span
                    className={`font-bold ${
                      t.priority?.toUpperCase() === "HIGH"
                        ? "text-red-600"
                        : t.priority?.toUpperCase() === "MEDIUM"
                        ? "text-amber-700"
                        : "text-slate-700"
                    }`}
                  >
                    {t.priority}
                  </span>
                </p>

                <p className="text-xs text-slate-500 mt-2 m-0">
                  Created: {new Date(t.createdAt).toLocaleString()}
                </p>
              </a>
            ))}
        </div>
      </div>
    </div>
  );
}