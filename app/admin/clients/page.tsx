"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface ClientRecord {
  id: number;
  email: string;
  companyName: string;
  totalLicenses: number;
  created_at: string;
}

export default function AdminClientsPage() {
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadClients() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/clients");
      const json = await res.json();
      setClients(json.clients || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadClients();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-8">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Client Directory
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Clients <span className="text-[#2563EB]">Overview</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Manage all registered companies and license limits.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Registered Clients:</span>
            <span>{clients.length}</span>
          </div>
        </div>

        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading clients...
          </div>
        )}

        {!loading && clients.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            No clients found.
          </div>
        )}

        {!loading && clients.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {clients.map((c) => (
              <div
                key={c.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-xl font-bold text-[#0A1628] m-0">
                      {c.companyName}
                    </h2>
                    <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 shrink-0">
                      {c.totalLicenses} {c.totalLicenses === 1 ? "License" : "Licenses"}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 mt-1 m-0">{c.email}</p>

                  <p className="mt-4 text-sm text-slate-700 m-0">
                    <strong className="text-[#0A1628]">Total Licenses:</strong>{" "}
                    <span className="text-[#2563EB] font-extrabold">
                      {c.totalLicenses}
                    </span>
                  </p>
                </div>

                <div className="mt-6">
                  <Link
                    href={`/admin/clients/${c.id}`}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 transition"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}