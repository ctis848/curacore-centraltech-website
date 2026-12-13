"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface CompanyRecord {
  id: string;
  name: string;
  license_count: number;
  annual_price: number | string;
}

export default function ManageCompany() {
  // Tell TS that params is always an object
  const params = useParams() as Record<string, string>;
  const companyId = params.companyId;

  const [company, setCompany] = useState<CompanyRecord | null>(null);
  const [adjust, setAdjust] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/admin/licenses/company?id=${companyId}`);
        const data = await res.json();
        setCompany(data || null);
      } finally {
        setLoading(false);
      }
    }
    if (companyId) {
      load();
    } else {
      setLoading(false);
    }
  }, [companyId]);

  async function update() {
    if (saving) return;
    setSaving(true);
    try {
      await fetch("/api/admin/licenses/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_id: companyId,
          adjust: Number(adjust),
        }),
      });

      window.location.reload();
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading…
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs space-y-4">
          <p className="m-0 font-semibold text-[#0A1628]">Company not found.</p>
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
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xs">
          <div className="flex items-center justify-between gap-3 mb-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              License Allocation
            </span>
            <Link
              href="/admin/companies"
              className="text-xs font-bold text-[#2563EB] hover:underline"
            >
              ← Companies
            </Link>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Manage <span className="text-[#2563EB]">{company.name}</span>
          </h1>
        </div>

        <div className="bg-white shadow-2xs border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-sm">
            <p className="m-0 text-slate-700">
              <strong className="text-[#0A1628]">Current Licenses:</strong>{" "}
              <span className="font-extrabold text-[#2563EB]">
                {company.license_count}
              </span>
            </p>
            <p className="m-0 text-slate-700">
              <strong className="text-[#0A1628]">Annual Fee:</strong>{" "}
              <span className="font-extrabold text-[#0A1628]">
                ₦{Number(company.annual_price).toLocaleString()}
              </span>
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Adjust License Count (+/-)
            </label>
            <input
              type="number"
              placeholder="Add or remove licenses"
              className="border border-slate-300 bg-white text-[#0A1628] rounded-xl p-3.5 w-full text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={adjust}
              onChange={(e) => setAdjust(Number(e.target.value))}
            />
          </div>

          <button
            type="button"
            onClick={update}
            disabled={saving}
            className="bg-[#0A1628] text-white py-3.5 px-6 rounded-full w-full text-sm font-bold hover:bg-slate-800 disabled:opacity-50 transition shadow-2xs"
          >
            {saving ? "Updating..." : "Update Licenses"}
          </button>
        </div>
      </div>
    </div>
  );
}