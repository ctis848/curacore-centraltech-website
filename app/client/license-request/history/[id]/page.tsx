"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import Link from "next/link";

interface LicenseRequest {
  id: string;
  userId: string;
  productName: string;
  requestKey: string;
  status: string;
  requestedAt: string;
  notes: string | null;
  processedat?: string | null;
  processedby?: string | null;
}

interface License {
  id: string;
  licenseKey: string;
  productName: string;
  status: string;
  created_at: string;
}

export default function LicenseRequestDetailsPage({ params }: any) {
  const supabase = supabaseBrowser();

  const [request, setRequest] = useState<LicenseRequest | null>(null);
  const [license, setLicense] = useState<License | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadDetails() {
    setLoading(true);

    // 1. Load the request
    const { data: reqData } = await supabase
      .from("LicenseRequest")
      .select("*")
      .eq("id", params.id)
      .single();

    if (reqData) {
      setRequest(reqData);
    }

    // 2. If approved, load the license generated from this request
    if (reqData?.status === "APPROVED") {
      const { data: licData } = await supabase
        .from("License")
        .select("*")
        .eq("licenseRequestId", params.id)
        .single();

      if (licData) {
        setLicense(licData);
      }
    }

    setLoading(false);
  }

  useEffect(() => {
    loadDetails();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading request details…
        </div>
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-3xl mx-auto bg-white border border-red-200 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-4">
          <p className="text-sm font-bold text-red-700 m-0">
            Request not found.
          </p>
          <Link
            href="/client/license-request/history"
            className="inline-flex items-center px-4 py-2 rounded-full bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 transition"
          >
            ← Back to History
          </Link>
        </div>
      </div>
    );
  }

  const statusBadgeClass =
    request.status === "PENDING"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : request.status === "APPROVED"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : "bg-red-50 text-red-700 border-red-200";

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 max-w-3xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Provisioning
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              License Request <span className="text-[#2563EB]">Details</span>
            </h1>
          </div>

          <Link
            href="/client/license-request/history"
            className="inline-flex items-center px-4 py-2 rounded-full border border-slate-300 bg-white text-[#0A1628] text-xs font-bold hover:bg-slate-100 transition self-start sm:self-auto"
          >
            ← Back to History
          </Link>
        </div>

        {/* DETAILS CARD */}
        <div className="bg-white shadow-2xs rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-5">
          {/* Product */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Product
            </h2>
            <p className="text-sm font-bold text-[#0A1628] mt-1 m-0">
              {request.productName}
            </p>
          </div>

          {/* Request Key */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              License Request Key
            </h2>
            <p className="font-mono text-xs text-[#0A1628] break-all mt-1.5 m-0">
              {request.requestKey}
            </p>
          </div>

          {/* Notes */}
          {request.notes && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Notes
              </h2>
              <p className="text-sm text-slate-700 whitespace-pre-line mt-1.5 m-0">
                {request.notes}
              </p>
            </div>
          )}

          {/* Status & Timestamps */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Status
              </h2>
              <div className="mt-2">
                <span
                  className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${statusBadgeClass}`}
                >
                  {request.status}
                </span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Requested At
              </h2>
              <p className="text-sm font-semibold text-[#0A1628] mt-1.5 m-0">
                {new Date(request.requestedAt).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Processed Info */}
          {request.processedat && (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Processed
              </h2>
              <p className="text-sm text-slate-700 mt-1.5 m-0">
                <strong className="text-[#0A1628]">
                  {request.processedby}
                </strong>{" "}
                at {new Date(request.processedat).toLocaleString()}
              </p>
            </div>
          )}

          {/* License Info (if approved) */}
          {license && (
            <div className="p-5 bg-emerald-50/80 border border-emerald-200 rounded-2xl space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-800 m-0">
                  Generated License
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white text-emerald-700 border border-emerald-200">
                  {license.status}
                </span>
              </div>

              <p className="text-sm text-emerald-950 m-0 break-all">
                <span className="font-bold">License Key:</span>{" "}
                <span className="font-mono text-xs">{license.licenseKey}</span>
              </p>

              <p className="text-sm text-emerald-950 m-0">
                <span className="font-bold">Created At:</span>{" "}
                {new Date(license.created_at).toLocaleString()}
              </p>

              <div className="pt-2">
                <Link
                  href={`/client/licenses/${license.id}`}
                  className="inline-flex items-center px-4 py-2 rounded-full bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 transition shadow-2xs"
                >
                  View License →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}