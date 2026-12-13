"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedSuccess from "@/components/AnimatedSuccess";

interface PaymentInfo {
  amount: number;
  reference: string;
  paidAt: string;
  licenseCount?: number;
}

function SuccessContent() {
  const params = useSearchParams();
  const reference = params?.get("reference") ?? null;

  const [loading, setLoading] = useState(true);
  const [payment, setPayment] = useState<PaymentInfo | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      if (!reference) {
        setError("Missing payment reference.");
        setLoading(false);
        return;
      }

      try {
        // Verify payment with backend
        const res = await fetch(`/api/payments/verify?reference=${reference}`);
        const data = await res.json();

        if (!data.success) {
          setError("Unable to verify payment.");
          setLoading(false);
          return;
        }

        // Fetch user payment history
        const historyRes = await fetch("/api/my-history");
        const historyData = await historyRes.json();

        const latest = historyData?.find(
          (h: any) => h.reference === reference
        );

        setPayment({
          amount: latest?.amount || 0,
          reference,
          paidAt: latest?.paidAt || new Date().toISOString(),
          licenseCount: latest?.licenseCount,
        });
      } catch (err) {
        console.error(err);
        setError("Error loading payment details.");
      }

      setLoading(false);
    }

    load();
  }, [reference]);

  if (loading) {
    return (
      <div className="p-8 text-center text-sm font-semibold text-slate-600">
        Verifying payment…
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-20 p-6 sm:p-8 bg-white border border-slate-200 shadow-2xs rounded-3xl text-center space-y-4">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 border border-red-200">
          Verification Error
        </span>
        <h1 className="text-2xl font-extrabold text-[#0A1628] m-0">
          Verification Failed
        </h1>
        <p className="text-sm text-slate-600 m-0">{error}</p>
        <div className="pt-2">
          <a
            href="/client/renew-annual"
            className="inline-block bg-[#0A1628] text-white text-xs font-bold px-5 py-2.5 rounded-full hover:bg-slate-800 transition shadow-2xs"
          >
            Try Again
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto mt-20 p-6 sm:p-8 bg-white border border-slate-200 shadow-2xs rounded-3xl text-center space-y-5">
      {/* ANIMATED SUCCESS SCREEN */}
      <AnimatedSuccess />

      <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold uppercase tracking-wider">
        <span className="w-2 h-2 rounded-full bg-emerald-600" />
        Verified Payment
      </div>

      <h1 className="text-3xl font-extrabold tracking-tight text-[#0A1628] m-0">
        Payment <span className="text-[#2563EB]">Successful</span>
      </h1>

      <p className="text-sm text-slate-600 m-0">
        Your payment has been verified successfully.
      </p>

      {payment && (
        <div className="text-left space-y-2.5 bg-slate-50 border border-slate-200 p-4 rounded-2xl text-sm text-slate-700">
          <p className="m-0">
            <strong className="text-[#0A1628]">Amount:</strong>{" "}
            <span className="font-extrabold text-[#0A1628]">
              ₦{payment.amount.toLocaleString()}
            </span>
          </p>

          {payment.licenseCount && (
            <p className="m-0">
              <strong className="text-[#0A1628]">Licenses Purchased:</strong>{" "}
              {payment.licenseCount}
            </p>
          )}

          <p className="m-0 break-all">
            <strong className="text-[#0A1628]">Reference:</strong>{" "}
            <span className="font-mono text-xs">{payment.reference}</span>
          </p>

          <p className="m-0">
            <strong className="text-[#0A1628]">Date:</strong>{" "}
            {new Date(payment.paidAt).toLocaleString()}
          </p>
        </div>
      )}

      <div className="pt-2">
        <a
          href="/client/renewal-history"
          className="inline-block bg-[#2563EB] text-white text-xs font-bold px-6 py-3 rounded-full font-semibold hover:bg-blue-700 transition shadow-2xs"
        >
          View Renewal History
        </a>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <>
      <Navbar />

      <div className="min-h-screen bg-slate-50 text-[#0A1628] pt-16 pb-20 px-4">
        <Suspense
          fallback={
            <div className="p-8 text-center text-sm text-slate-600">
              Loading…
            </div>
          }
        >
          <SuccessContent />
        </Suspense>
      </div>

      <Footer />
    </>
  );
}