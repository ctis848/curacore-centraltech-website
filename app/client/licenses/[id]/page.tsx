"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function LicenseDetailsPage() {
  // Explicitly type params so TS knows the shape
  const params = useParams<{ id: string }>();

  // Safe extraction
  const id = params?.id ?? null;

  const supabase = supabaseBrowser();
  const [license, setLicense] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return; // Guard against null
    loadLicense();
  }, [id]);

  async function loadLicense() {
    setLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = session?.user;
    if (!user) {
      setLicense(null);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("License")
      .select(`
        id,
        productName,
        licenseKey,
        status,
        activationCount,
        maxActivations,
        expiresAt,
        createdAt,
        updatedAt,
        userId
      `)
      .eq("id", id)
      .eq("userId", user.id)
      .single();

    if (!error) setLicense(data);
    setLoading(false);
  }

  async function renewLicense() {
    const res = await fetch("/api/client/renew-license", {
      method: "POST",
      body: JSON.stringify({ id }),
    });

    const json = await res.json();
    if (json.success) loadLicense();
  }

  function downloadLicense() {
    const content = `PRODUCT=${license.productName}
LICENSE_KEY=${license.licenseKey}
USER=${license.userId}`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${license.productName}-license.txt`;
    a.click();

    URL.revokeObjectURL(url);
  }

  function copyLicenseKey() {
    navigator.clipboard.writeText(license.licenseKey);
    alert("License key copied");
  }

  if (!id) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white border border-red-200 rounded-2xl p-6 text-sm font-bold text-red-700 shadow-2xs">
          Invalid license ID
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading license…
        </div>
      </div>
    );
  }

  if (!license) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-500 shadow-2xs">
          License not found.
        </div>
      </div>
    );
  }

  const isActive = license.status === "ACTIVE";

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-3xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Management
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              License <span className="text-[#2563EB]">Details</span>
            </h1>
          </div>

          <span
            className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-bold border self-start sm:self-auto ${
              isActive
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            {license.status}
          </span>
        </div>

        {/* DETAILS CARD */}
        <div className="bg-white shadow-2xs rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-4 text-sm text-slate-700">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <p className="m-0">
              <strong className="text-[#0A1628]">Product:</strong>{" "}
              <span className="font-bold text-[#0A1628]">
                {license.productName}
              </span>
            </p>

            <p className="font-mono text-xs break-all m-0">
              <strong className="font-sans text-sm text-[#0A1628]">
                License Key:
              </strong>{" "}
              {license.licenseKey}
            </p>

            <p className="m-0 flex items-center gap-2">
              <strong className="text-[#0A1628]">Status:</strong>
              <span
                className={`inline-block px-3 py-0.5 rounded-full text-xs font-bold border ${
                  isActive
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {license.status}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Activation Count
              </p>
              <p className="text-xl font-extrabold text-[#0A1628] mt-1 m-0">
                {license.activationCount}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Max Activations
              </p>
              <p className="text-xl font-extrabold text-[#0A1628] mt-1 m-0">
                {license.maxActivations}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
            <p className="m-0">
              <strong className="text-[#0A1628]">Expires At:</strong>{" "}
              {license.expiresAt
                ? new Date(license.expiresAt).toLocaleString()
                : "—"}
            </p>

            <p className="m-0">
              <strong className="text-[#0A1628]">Created:</strong>{" "}
              {new Date(license.createdAt).toLocaleString()}
            </p>

            <p className="m-0">
              <strong className="text-[#0A1628]">Updated:</strong>{" "}
              {new Date(license.updatedAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-2xs flex flex-wrap gap-3">
          <button
            type="button"
            onClick={copyLicenseKey}
            className="px-5 py-2.5 bg-[#0A1628] text-white text-xs font-bold rounded-full hover:bg-slate-800 transition shadow-2xs"
          >
            Copy Key
          </button>

          <button
            type="button"
            onClick={downloadLicense}
            className="px-5 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-full hover:bg-blue-700 transition shadow-2xs"
          >
            Download License
          </button>

          <button
            type="button"
            onClick={renewLicense}
            className="px-5 py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-full hover:bg-emerald-700 transition shadow-2xs"
          >
            Renew License
          </button>

          <a
            href={`/client/licenses/${id}/history`}
            className="px-5 py-2.5 border border-slate-300 bg-white text-[#0A1628] text-xs font-bold rounded-full hover:bg-slate-100 transition"
          >
            Activation History
          </a>

          <a
            href={`/client/licenses/${id}/transfer`}
            className="px-5 py-2.5 border border-blue-200 bg-blue-50 text-[#2563EB] text-xs font-bold rounded-full hover:bg-blue-100 transition"
          >
            Transfer License
          </a>
        </div>
      </div>
    </div>
  );
}