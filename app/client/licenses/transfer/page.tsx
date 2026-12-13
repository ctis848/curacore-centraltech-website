"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { v4 as uuid } from "uuid";

export default function TransferLicensePage() {
  const params = useParams();

  // Safe access without altering behavior
  const id = (params?.id as string) ?? "";

  const supabase = supabaseBrowser();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const submitTransfer = async () => {
    setError(null);
    setSuccess(false);

    if (!email.trim()) {
      setError("Recipient email is required.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.push("/auth/client/login");
        return;
      }

      const { error: insertError } = await supabase
        .from("LicenseTransferRequest")
        .insert({
          id: uuid(),
          userId: user.id,
          licenseId: id,
          newUserEmail: email,
          reason,
          status: "PENDING",
        });

      if (insertError) {
        console.error(insertError);
        setError("Failed to submit transfer request.");
        return;
      }

      setSuccess(true);
      setEmail("");
      setReason("");
    } catch (err) {
      console.error(err);
      setError("Unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore License Management
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Transfer <span className="text-[#2563EB]">License</span>
          </h1>
          <p className="text-sm text-slate-600 m-0">
            Submit a license ownership transfer request with an optional reason for review.
          </p>
        </div>

        {/* FORM CARD */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-5">
          {error && (
            <p className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 p-3.5 rounded-xl m-0">
              {error}
            </p>
          )}

          {success && (
            <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl m-0">
              Transfer request submitted successfully.
            </p>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Recipient Email
            </label>
            <input
              type="email"
              className="w-full rounded-xl border border-slate-300 bg-white text-[#0A1628] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Recipient Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Reason (optional)
            </label>
            <textarea
              className="w-full rounded-xl border border-slate-300 bg-white text-[#0A1628] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              rows={3}
              placeholder="Reason (optional)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={saving}
            />
          </div>

          <button
            type="button"
            onClick={submitTransfer}
            disabled={saving}
            className="w-full rounded-full bg-[#2563EB] hover:bg-blue-700 px-6 py-3.5 text-sm font-bold text-white shadow-2xs transition disabled:opacity-50"
          >
            {saving ? "Submitting…" : "Submit Transfer Request"}
          </button>
        </div>
      </div>
    </div>
  );
}