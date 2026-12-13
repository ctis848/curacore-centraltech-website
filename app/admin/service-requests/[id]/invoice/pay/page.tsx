"use client";

import { useParams } from "next/navigation";
import { useState } from "react";

export default function PayInvoicePage() {
  const { id } = useParams() as { id: string };
  const [loading, setLoading] = useState(false);

  const handlePay = async () => {
    setLoading(true);

    try {
      const res = await fetch(`/api/paystack/initiate?id=${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });

      const contentType = res.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        alert("Invalid server response from payment gateway.");
        setLoading(false);
        return;
      }

      const json = await res.json();

      if (!res.ok) {
        alert(json.error || "Unable to start payment");
        setLoading(false);
        return;
      }

      window.location.href = json.authorization_url;
    } catch (err) {
      console.error("Payment error:", err);
      alert("Network error starting payment");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8 flex items-start justify-center">
      <div className="max-w-xl w-full space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Secure Checkout
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
            Make <span className="text-[#2563EB]">Payment</span>
          </h1>
          <p className="text-xs font-mono text-slate-600 mt-1 m-0">
            Invoice for Service Request ID: {id}
          </p>
        </div>

        {/* BODY */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-5 text-slate-800">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
            <p className="text-sm sm:text-base text-[#0A1628] m-0">
              You will be redirected to{" "}
              <span className="font-extrabold text-[#2563EB]">Paystack</span> to
              complete this payment securely.
            </p>

            <p className="text-xs text-slate-600 m-0">
              After a successful payment, you’ll be redirected back and the
              invoice will be marked as{" "}
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                PAID
              </span>
              .
            </p>
          </div>

          <button
            type="button"
            onClick={handlePay}
            disabled={loading}
            className="w-full bg-[#2563EB] hover:bg-blue-700 text-white py-3.5 px-6 rounded-full text-sm font-bold shadow-2xs disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {loading ? "Redirecting to Paystack..." : "Proceed to Paystack"}
          </button>
        </div>
      </div>
    </div>
  );
}