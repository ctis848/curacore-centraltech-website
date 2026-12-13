"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";

type MsgType = { type: "error" | "success"; text: string } | null;

export default function SendLicensePage() {
  // Declare searchParams ONCE — and force non-null
  const searchParams = useSearchParams()!;

  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [licenseKey, setLicenseKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<MsgType>(null);

  // Auto-fill from URL
  useEffect(() => {
    const emailParam = searchParams.get("email") ?? "";
    const companyParam = searchParams.get("company") ?? "";

    setEmail(emailParam);
    setCompanyName(companyParam);
  }, [searchParams]);

  async function handleSend() {
    setMsg(null);
    setLoading(true);

    const payload = {
      email,
      companyName,
      licenseKey,
      createdAt: new Date().toISOString(),
    };

    const res = await fetch("/api/admin/send-license", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setMsg({ type: "error", text: data.error || "Failed to save license" });
      return;
    }

    setMsg({ type: "success", text: "License saved successfully" });
    setLicenseKey("");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 max-w-2xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Admin Licensing
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
            Send License <span className="text-[#2563EB]">Manually</span>
          </h1>
          <p className="text-sm text-slate-600 m-0">
            Assign and save a license key for a client organization.
          </p>
        </div>

        {/* FORM CARD */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Client Email
            </label>
            <input
              type="email"
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Client Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Company Name
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Company Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              License Key
            </label>
            <textarea
              className="w-full px-4 py-3 text-xs font-mono border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              rows={4}
              placeholder="Paste License Key"
              value={licenseKey}
              onChange={(e) => setLicenseKey(e.target.value)}
            />
          </div>

          {msg && (
            <div
              className={`p-3.5 rounded-xl text-xs font-bold border ${
                msg.type === "success"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              {msg.text}
            </div>
          )}

          <button
            type="button"
            onClick={handleSend}
            disabled={loading}
            className={`w-full py-3.5 px-6 text-sm font-bold rounded-full text-white transition shadow-2xs ${
              loading
                ? "bg-slate-400 cursor-not-allowed"
                : "bg-[#2563EB] hover:bg-blue-700"
            }`}
          >
            {loading ? "Saving..." : "Save License"}
          </button>
        </div>
      </div>
    </div>
  );
}