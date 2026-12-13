"use client";

import { useState, useEffect } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function TransferLicensePage() {
  const supabase = supabaseBrowser();

  const [licenses, setLicenses] = useState<any[]>([]);
  const [selectedLicenseId, setSelectedLicenseId] = useState("");

  const [productName, setProductName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [oldLicenseKey, setOldLicenseKey] = useState("");
  const [newRequestKey, setNewRequestKey] = useState("");

  const [loading, setLoading] = useState(false);
  const [autoLoading, setAutoLoading] = useState(true);

  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // Load all approved licenses for this user
  useEffect(() => {
    async function loadLicenses() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user || !user.email) {
          setAutoLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from("LicenseRequest")
          .select("*")
          .eq("userEmail", user.email)
          .eq("status", "APPROVED")
          .order("processedAt", { ascending: false });

        if (!error && data) {
          setLicenses(data);

          // Auto-select the most recent license
          if (data.length > 0) {
            const latest = data[0];
            setSelectedLicenseId(latest.id);
            setProductName(latest.productName ?? "");
            setCompanyName(latest.companyName ?? "");
            setOldLicenseKey(latest.licenseKey ?? "");
          }
        }
      } catch (err) {
        console.error("Auto-load error:", err);
      }

      setAutoLoading(false);
    }

    loadLicenses();
  }, [supabase]);

  // When user selects a different license from dropdown
  useEffect(() => {
    if (!selectedLicenseId) return;

    const selected = licenses.find((l) => l.id === selectedLicenseId);
    if (selected) {
      setProductName(selected.productName ?? "");
      setCompanyName(selected.companyName ?? "");
      setOldLicenseKey(selected.licenseKey ?? "");
    }
  }, [selectedLicenseId, licenses]);

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setError("");

    if (!oldLicenseKey.trim() || !newRequestKey.trim()) {
      setError("Old License Key and New Request-Key are required.");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/client/transfer-license", {
        method: "POST",
        body: JSON.stringify({
          oldLicenseKey: oldLicenseKey.trim(),
          newRequestKey: newRequestKey.trim(),
          productName,
          companyName,
        }),
      });

      const json = await res.json();

      if (!json.success) {
        setError(json.message || "Unable to submit transfer request.");
        return;
      }

      setMsg("Transfer request submitted successfully.");
      setNewRequestKey("");
    } catch (err) {
      console.error(err);
      setError("Unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Management
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Transfer <span className="text-[#2563EB]">License</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Move an approved license key to a new workstation using its generated Request-Key.
            </p>
          </div>

          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold self-start sm:self-auto">
            {autoLoading ? "Loading…" : `${licenses.length} Approved`}
          </span>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleTransfer}
          className="bg-white rounded-3xl shadow-2xs border border-slate-200 p-6 sm:p-8 space-y-5"
        >
          {/* License Dropdown */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Select License to Transfer
            </label>

            <select
              className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={selectedLicenseId}
              onChange={(e) => setSelectedLicenseId(e.target.value)}
            >
              {licenses.length === 0 && (
                <option value="">No approved licenses found</option>
              )}

              {licenses.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.productName} — {l.licenseKey}
                </option>
              ))}
            </select>
          </div>

          {/* Product Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Product Name
            </label>
            <input
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-100 text-slate-700 font-semibold"
              value={productName}
              readOnly
            />
          </div>

          {/* Company Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Company Name
            </label>
            <input
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl bg-slate-100 text-slate-700 font-semibold"
              value={companyName}
              readOnly
            />
          </div>

          {/* Old License Key */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Old License Key
            </label>
            <input
              className="w-full px-4 py-3 text-xs border border-slate-200 rounded-xl font-mono bg-slate-100 text-slate-800"
              value={oldLicenseKey}
              readOnly
            />
          </div>

          {/* New Request Key */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              New Request-Key (from new computer)
            </label>
            <textarea
              className="w-full px-4 py-3 text-xs border border-slate-300 rounded-xl font-mono bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              rows={5}
              value={newRequestKey}
              onChange={(e) => setNewRequestKey(e.target.value)}
              placeholder="Paste the new machine's Request-Key..."
            />
          </div>

          {/* Messages */}
          {error && (
            <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 p-3.5 rounded-xl m-0">
              {error}
            </p>
          )}

          {msg && (
            <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl m-0">
              {msg}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 px-6 text-sm font-bold rounded-full shadow-2xs transition ${
              loading
                ? "bg-slate-400 cursor-not-allowed text-white"
                : "bg-[#2563EB] hover:bg-blue-700 text-white"
            }`}
          >
            {loading ? "Submitting..." : "Submit Transfer Request"}
          </button>
        </form>

        {/* Instruction Block */}
        <div className="p-6 sm:p-8 bg-white border border-slate-200 rounded-3xl shadow-2xs space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            Transfer Guidelines
          </div>
          <h2 className="text-xl font-extrabold text-[#0A1628] m-0">
            Important Notes
          </h2>

          <ul className="list-disc ml-5 text-sm text-slate-600 space-y-2 m-0">
            <li>Select the correct license you want to transfer.</li>
            <li>The Old License Key is automatically loaded based on your selection.</li>
            <li>Generate a New Request-Key from the new computer.</li>
            <li>Your request will be reviewed manually by an administrator.</li>
            <li>You will receive a new license key via email once approved.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}