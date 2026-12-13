"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase/client";

interface Machine {
  id: string;
  device_id: string; // Machine Key from EMR
  company_id: string;
  active: boolean;
  created_at: string;
  companies: {
    name: string;
  } | null;
}

export default function AdminMachineDetailsPage({ params }: any) {
  const supabase = supabaseBrowser();
  const machineId = params?.id;

  const [machine, setMachine] = useState<Machine | null>(null);
  const [loading, setLoading] = useState(true);

  function getActivationAge(date: string) {
    const now = new Date();
    const act = new Date(date);
    const diff = now.getTime() - act.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) return "Today";
    if (days === 1) return "1 day ago";
    return `${days} days ago`;
  }

  useEffect(() => {
    async function loadMachine() {
      if (!machineId) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("machines")
        .select("*, companies(name)")
        .eq("id", machineId)
        .single();

      if (error) console.error(error);

      setMachine(data || null);
      setLoading(false);
    }

    loadMachine();
  }, [machineId, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading machine details…
        </div>
      </div>
    );
  }

  if (!machine) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-4xl mx-auto bg-white border border-red-200 rounded-2xl p-8 text-sm text-red-700 font-semibold shadow-2xs space-y-4">
          <p className="m-0">Machine not found.</p>
          <Link
            href="/admin/companies"
            className="inline-flex items-center px-4 py-2 rounded-full bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 transition"
          >
            ← Back to Companies
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 max-w-4xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Workstation Registry
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Machine <span className="text-[#2563EB]">Details</span>
            </h1>
          </div>

          <Link
            href={`/admin/company/${machine.company_id}/machines`}
            className="inline-flex items-center px-4 py-2 rounded-full border border-slate-300 bg-white text-[#0A1628] text-xs font-bold hover:bg-slate-100 transition self-start sm:self-auto"
          >
            ← Company Machines
          </Link>
        </div>

        {/* DETAILS CARD */}
        <div className="bg-white rounded-2xl shadow-2xs border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="space-y-3 text-slate-700 text-sm sm:text-base">
            <p className="m-0">
              <strong className="text-[#0A1628]">Machine ID:</strong>{" "}
              <span className="font-mono text-xs sm:text-sm">
                {machine.id}
              </span>
            </p>
            <p className="m-0 break-all">
              <strong className="text-[#0A1628]">Machine Key:</strong>{" "}
              <span className="font-mono text-xs sm:text-sm">
                {machine.device_id}
              </span>
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Company:</strong>{" "}
              {machine.companies?.name ?? "Unknown"}
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Activated On:</strong>{" "}
              {new Date(machine.created_at).toLocaleString()}
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Activation Age:</strong>{" "}
              {getActivationAge(machine.created_at)}
            </p>
            <p className="m-0 flex items-center gap-2">
              <strong className="text-[#0A1628]">Status:</strong>
              {machine.active ? (
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Active
                </span>
              ) : (
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
                  Inactive
                </span>
              )}
            </p>
          </div>

          {/* ADMIN ACTIONS */}
          <div className="flex flex-wrap gap-3.5 pt-2">
            <button
              type="button"
              className="px-6 py-3 bg-red-600 text-white text-xs font-bold rounded-full hover:bg-red-700 shadow-2xs transition"
            >
              Deactivate Machine
            </button>

            <button
              type="button"
              className="px-6 py-3 bg-[#2563EB] text-white text-xs font-bold rounded-full hover:bg-blue-700 shadow-2xs transition"
            >
              Activate Machine
            </button>
          </div>
        </div>

        {/* TRANSFER HISTORY */}
        <div className="bg-white rounded-2xl shadow-2xs border border-slate-200 p-6 sm:p-8">
          <h2 className="text-lg font-extrabold text-[#0A1628] mb-2 m-0">
            Transfer History
          </h2>
          <p className="text-sm text-slate-500 m-0">
            No transfer history available.
          </p>
        </div>
      </div>
    </div>
  );
}