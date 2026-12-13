"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function TransferLicensePage() {
  const params = useParams();
  const id = (params?.id as string) ?? "";

  const supabase = supabaseBrowser();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");

    if (!email.trim()) {
      setMsg("Enter recipient email.");
      return;
    }

    setSaving(true);

    const res = await fetch("/api/client/transfer-license", {
      method: "POST",
      body: JSON.stringify({ licenseId: id, newEmail: email }),
    });

    const json = await res.json();

    if (!json.success) {
      setMsg(json.error);
      setSaving(false);
      return;
    }

    setMsg("Transfer request sent to admin.");
    setSaving(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore License Management
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Transfer <span className="text-[#2563EB]">License</span>
          </h1>
          <p className="text-sm text-slate-600 m-0">
            Submit a license ownership transfer request for administrator approval.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleTransfer}
          className="bg-white shadow-2xs p-6 sm:p-8 rounded-3xl border border-slate-200 space-y-5"
        >
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Recipient Email
            </label>
            <input
              type="email"
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter new owner's email"
            />
          </div>

          {msg && (
            <div className="p-3.5 rounded-xl text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
              {msg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className={`w-full py-3.5 px-6 text-sm font-bold rounded-full shadow-2xs transition ${
              saving
                ? "bg-slate-400 cursor-not-allowed text-white"
                : "bg-[#2563EB] hover:bg-blue-700 text-white"
            }`}
          >
            {saving ? "Sending..." : "Send Transfer Request"}
          </button>
        </form>
      </div>
    </div>
  );
}