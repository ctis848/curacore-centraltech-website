"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function LicenseRequestSuccessPage() {
  const params = useSearchParams();

  const productName = params?.get("product") ?? "Unknown Product";
  const requestKey = params?.get("key") ?? "N/A";
  const timestamp = params?.get("time")
    ? new Date(params.get("time")!).toLocaleString()
    : new Date().toLocaleString();

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl space-y-6">
        {/* Header */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xs text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            Request Submitted
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] m-0">
            License Request Sent{" "}
            <span className="text-[#2563EB]">Successfully</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto leading-relaxed m-0">
            Your request has been submitted to our licensing team. You will
            receive an email once your license key has been generated and
            approved.
          </p>
        </div>

        {/* Success Box */}
        <div className="bg-white shadow-2xs rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-6">
          <h2 className="text-xl font-extrabold text-[#0A1628] m-0">
            Request Details
          </h2>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3.5 text-sm">
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Product
              </span>
              <p className="font-bold text-[#0A1628] mt-1 m-0">
                {productName}
              </p>
            </div>

            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                License Request Key
              </span>
              <p className="font-mono text-xs text-[#0A1628] break-all mt-1 m-0">
                {requestKey}
              </p>
            </div>

            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Submitted At
              </span>
              <p className="font-medium text-slate-700 mt-1 m-0">
                {timestamp}
              </p>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-blue-50/70 border border-blue-200 p-5 rounded-2xl space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#2563EB] m-0">
              What happens next?
            </h3>
            <ul className="list-disc ml-5 mt-2 text-slate-700 text-sm space-y-1.5 m-0">
              <li>Your request will be reviewed by an administrator.</li>
              <li>A license key will be generated for your machine.</li>
              <li>You will receive an email once the license is ready.</li>
            </ul>
          </div>

          {/* Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <Link
              href="/client/license-request"
              className="text-xs font-bold text-[#2563EB] hover:underline"
            >
              ← Submit Another Request
            </Link>

            <Link
              href="/client/licenses"
              className="bg-[#0A1628] text-white px-6 py-3 rounded-full text-xs font-bold hover:bg-slate-800 transition shadow-2xs text-center"
            >
              Go to My Licenses
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}