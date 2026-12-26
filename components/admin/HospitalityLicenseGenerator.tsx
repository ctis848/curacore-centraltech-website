"use client";

import React, { useCallback, useEffect, useState } from "react";

interface LicenseRow {
  id: string;
  license_code: string;
  plan_code: "STARTER" | "GROWTH" | "ENTERPRISE";
  renewal_days: number;
  max_rooms: number;
  max_staff: number;
  unlimited_locations: boolean;
  status: "AVAILABLE" | "REDEEMED" | "EXPIRED" | "REVOKED";
  expires_at: string | null;
  redeemed_by_tenant_id: string | null;
}

export default function HospitalityLicenseGenerator() {
  const [licenses, setLicenses] = useState<LicenseRow[]>([]);
  const [planCode, setPlanCode] = useState<"STARTER" | "GROWTH" | "ENTERPRISE">("ENTERPRISE");
  const [renewalDays, setRenewalDays] = useState("30");
  const [count, setCount] = useState("1");
  const [prefix, setPrefix] = useState("HOSP");
  const [customCode, setCustomCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadLicenses = useCallback(async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/hospitality-licenses", {
        cache: "no-store",
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to load licenses.");
        return;
      }
      setLicenses(Array.isArray(data.licenses) ? data.licenses : []);
    } catch {
      setError("Network error loading licenses.");
    }
  }, []);

  useEffect(() => {
    void loadLicenses();
  }, [loadLicenses]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch("/api/admin/hospitality-licenses", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planCode,
          renewalDays: Math.max(1, Number(renewalDays) || 30),
          count: Math.min(50, Math.max(1, Number(count) || 1)),
          prefix: prefix.trim() || "HOSP",
          licenseCode: customCode.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not issue license.");
        return;
      }
      setNotice(data.message || "License issued.");
      setCustomCode("");
      await loadLicenses();
    } catch {
      setError("Network error generating license.");
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async (licenseCode: string) => {
    setError(null);
    const res = await fetch("/api/admin/hospitality-licenses", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ licenseCode, status: "REVOKED" }),
    });
    if (res.ok) {
      setNotice(`Revoked ${licenseCode}.`);
      await loadLicenses();
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Hospitality License Keys
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Generate single or batch codes in <code>hospitality.subscription_licenses</code>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadLicenses()}
          className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold hover:bg-slate-50 cursor-pointer"
        >
          Reload Keys
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          {notice}
        </div>
      )}

      <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
        <select
          value={planCode}
          onChange={(e) => setPlanCode(e.target.value as "STARTER" | "GROWTH" | "ENTERPRISE")}
          className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
        >
          <option value="STARTER">STARTER</option>
          <option value="GROWTH">GROWTH</option>
          <option value="ENTERPRISE">ENTERPRISE</option>
        </select>
        <input
          type="number"
          min={1}
          value={renewalDays}
          onChange={(e) => setRenewalDays(e.target.value)}
          placeholder="Renewal days"
          className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="number"
          min={1}
          max={50}
          value={count}
          onChange={(e) => setCount(e.target.value)}
          placeholder="Batch count"
          className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
        />
        <input
          type="text"
          value={customCode}
          onChange={(e) => setCustomCode(e.target.value)}
          placeholder="Custom code (optional)"
          className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono uppercase"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-[#0A1628] text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
        >
          {loading ? "Issuing..." : "Generate"}
        </button>
      </form>

      <div className="overflow-x-auto border border-slate-200 rounded-xl">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-100 uppercase text-slate-600">
            <tr>
              <th className="py-2.5 px-3">Code</th>
              <th className="py-2.5 px-3">Plan</th>
              <th className="py-2.5 px-3">Term</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Redeemed By</th>
              <th className="py-2.5 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {licenses.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-4 px-3 text-slate-500">
                  No license codes issued yet.
                </td>
              </tr>
            ) : (
              licenses.map((lic) => (
                <tr key={lic.id}>
                  <td className="py-2.5 px-3 font-mono font-bold text-[#0A1628]">
                    {lic.license_code}
                  </td>
                  <td className="py-2.5 px-3">{lic.plan_code}</td>
                  <td className="py-2.5 px-3">{lic.renewal_days}d</td>
                  <td className="py-2.5 px-3 font-semibold">{lic.status}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-500">
                    {lic.redeemed_by_tenant_id || "—"}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {lic.status === "AVAILABLE" && (
                      <button
                        type="button"
                        onClick={() => void handleRevoke(lic.license_code)}
                        className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-700 font-bold hover:bg-rose-50 cursor-pointer"
                      >
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}