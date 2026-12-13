"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ServicePaymentCallback() {
  const params = useSearchParams()!;
  const reference = params.get("reference") ?? "";

  const [status, setStatus] = useState("checking");

  useEffect(() => {
    (async () => {
      const res = await fetch(
        `/api/service-request/payment-status?reference=${reference}`
      );
      const json = await res.json();
      if (res.ok) setStatus(json.status);
      else setStatus("failed");
    })();
  }, [reference]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-[#0A1628] px-4 sm:px-6">
      <div className="bg-white border border-slate-200 p-8 sm:p-10 rounded-3xl shadow-2xs max-w-lg w-full text-center space-y-4">
        {status === "checking" && (
          <>
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
              Pending Verification
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              Verifying Payment...
            </h1>
          </>
        )}

        {status === "success" && (
          <>
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              PAID
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-emerald-700 m-0">
              Payment Successful
            </h1>
            <p className="text-sm sm:text-base text-slate-600 m-0">
              Your service invoice has been paid.
            </p>
          </>
        )}

        {status === "failed" && (
          <>
            <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
              FAILED
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-red-700 m-0">
              Payment Failed
            </h1>
            <p className="text-sm sm:text-base text-slate-600 m-0">
              Please try again or contact support.
            </p>
          </>
        )}
      </div>
    </div>
  );
}