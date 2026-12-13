"use client";

import { useParams, useRouter, notFound } from "next/navigation";
import { useState, useEffect } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function ApproveTransferPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  // Guard against null
  if (!params?.id) {
    notFound();
  }

  const id = params.id;

  const supabase = supabaseBrowser();
  const [reqData, setReqData] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadRequest();
  }, [id]);

  async function loadRequest() {
    const { data, error } = await supabase
      .from("LicenseTransferRequest")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error(error);
      setError("Failed to load transfer request.");
      return;
    }

    setReqData(data);
  }

  async function approve() {
    setSaving(true);

    const { error } = await supabase
      .from("LicenseTransferRequest")
      .update({ status: "APPROVED" })
      .eq("id", id);

    if (error) {
      console.error(error);
      setError("Failed to approve transfer.");
      setSaving(false);
      return;
    }

    router.push("/admin/transfers");
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Administration
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Approve <span className="text-[#2563EB]">Transfer</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Review and approve this license transfer request.
            </p>
          </div>

          {reqData?.status && (
            <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200 self-start sm:self-auto">
              {reqData.status}
            </span>
          )}
        </div>

        {/* BODY */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-5">
          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
              {error}
            </div>
          )}

          {reqData ? (
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-2 text-sm text-slate-700">
                <p className="m-0">
                  <strong className="text-[#0A1628]">License:</strong>{" "}
                  <span className="font-mono">{reqData.licenseId}</span>
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">From:</strong>{" "}
                  {reqData.userId}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">To:</strong>{" "}
                  {reqData.newUserEmail}
                </p>
                <p className="m-0">
                  <strong className="text-[#0A1628]">Status:</strong>{" "}
                  {reqData.status}
                </p>
              </div>

              <button
                type="button"
                onClick={approve}
                disabled={saving}
                className="bg-[#2563EB] hover:bg-blue-700 text-white px-6 py-3 rounded-full text-xs font-bold shadow-2xs disabled:opacity-60 transition"
              >
                {saving ? "Approving…" : "Approve Transfer"}
              </button>
            </div>
          ) : (
            <p className="text-sm text-slate-600 m-0">Loading…</p>
          )}
        </div>
      </div>
    </div>
  );
}