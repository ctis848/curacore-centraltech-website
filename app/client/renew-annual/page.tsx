"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

interface Company {
  id: string;
  name: string;
  annual_price: number;
  renewal_date: string;
  license_count: number;
}

export default function RenewAnnualPage() {
  const supabase = supabaseBrowser();

  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadCompanyData();
    checkIfRenewalJustCompleted();
  }, []);

  // Detect if Paystack redirected back after payment
  async function checkIfRenewalJustCompleted() {
    const url = new URL(window.location.href);
    const reference = url.searchParams.get("reference");

    if (!reference) return;

    try {
      const res = await fetch(
        `/api/payments/verify?reference=${encodeURIComponent(reference)}`
      );
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success && data.status === "success") {
        setStatusMessage("Renewal payment verified. Your updated renewal schedule is shown below.");
        await loadCompanyData();
      } else if (res.ok && data.status) {
        setError(`Payment status: ${data.status}. Please contact support if this persists.`);
      }
    } catch (err) {
      console.error("Verification error:", err);
    }
  }

  async function loadCompanyData() {
    setLoading(true);
    setError("");

    const url = new URL(window.location.href);
    const companyIdFromLink = url.searchParams.get("company_id");

    // PRIORITY 1 — Magic link (NO LOGIN REQUIRED)
    if (companyIdFromLink) {
      const { data, error: queryError } = await supabase
        .from("companies")
        .select("id, name, annual_price, renewal_date, license_count")
        .eq("id", companyIdFromLink)
        .single();

      if (queryError || !data) {
        setError("Invalid or expired renewal link.");
        setLoading(false);
        return;
      }

      prepareCompany(data);
      return;
    }

    // PRIORITY 2 — Logged-in user fallback
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = session?.user;

    if (!user) {
      setError("You must be logged in.");
      setLoading(false);
      return;
    }

    const { data: membership } = await supabase
      .from("user_companies")
      .select("company_id")
      .eq("user_id", user.id)
      .single();

    if (!membership?.company_id) {
      setError("Company not found for this user.");
      setLoading(false);
      return;
    }

    const { data: companyData } = await supabase
      .from("companies")
      .select("id, name, annual_price, renewal_date, license_count")
      .eq("id", membership.company_id)
      .single();

    if (!companyData) {
      setError("Unable to load company billing details.");
      setLoading(false);
      return;
    }

    prepareCompany(companyData);
  }

  function prepareCompany(companyData: any) {
    const today = new Date();
    const renewal = new Date(companyData.renewal_date);

    // Auto-correct expired renewal dates
    if (!Number.isNaN(renewal.getTime()) && renewal < today) {
      renewal.setFullYear(renewal.getFullYear() + 1);
    }

    setCompany({
      ...companyData,
      renewal_date: Number.isNaN(renewal.getTime())
        ? companyData.renewal_date
        : renewal.toISOString(),
    });

    setLoading(false);
  }

  async function processPayment() {
    if (!company || processing) return;

    setProcessing(true);
    setError("");
    setStatusMessage("");

    try {
      const res = await fetch("/api/license/renew", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: company.id,
          companyId: company.id,
          amount: company.annual_price,
          currency: "NGN",
          provider: "paystack",
        }),
      });

      const data = await res.json().catch(() => ({}));
      const authUrl = data.authorization_url || data.authorizationUrl;

      if (!res.ok || !authUrl) {
        setError(data.error || "Unable to start Paystack renewal payment.");
        setProcessing(false);
        return;
      }

      if (data.reference) {
        sessionStorage.setItem("last_paystack_reference", String(data.reference));
      }

      setStatusMessage("Redirecting to Paystack checkout...");
      window.location.href = String(authUrl);
    } catch (err) {
      console.error("Payment error:", err);
      setError("Unable to start Paystack payment.");
      setProcessing(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] flex items-center justify-center p-10 text-sm font-medium text-slate-600">
        Loading company details…
      </div>
    );
  }

  if (error && !company) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-10 text-center text-red-700 font-semibold">
        {error}
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-10 text-center text-slate-600">
        No company data found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            Paystack Annual Renewal
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Renew Annual <span className="text-[#2563EB]">Payment</span>
          </h1>
          <p className="text-sm text-slate-600 m-0">
            Complete your annual license renewal securely via Paystack.
          </p>
        </div>

        {/* COMPANY SUMMARY CARD */}
        <div className="rounded-3xl shadow-2xs border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-[#0A1628] m-0">
              {company.name}
            </h2>

            <span className="px-4 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB]">
              COMPANY ID: {company.id}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Total Licenses Allowed
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#0A1628] m-0">
                {company.license_count}
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                Next Renewal Date
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#2563EB] m-0">
                {new Date(company.renewal_date).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-blue-50/60 border border-blue-200">
            <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB] m-0">
              Annual Fee (Paystack)
            </p>
            <p className="mt-2 text-4xl font-extrabold text-[#0A1628] m-0">
              ₦{Number(company.annual_price || 0).toLocaleString("en-NG")}
            </p>
          </div>

          {statusMessage && (
            <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-sm font-medium text-[#0A1628]">
              {statusMessage}
            </div>
          )}

          {error && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-sm font-semibold text-red-700">
              {error}
            </div>
          )}

          {/* PAYSTACK PAYMENT BUTTON */}
          <button
            type="button"
            onClick={processPayment}
            disabled={processing}
            className={`w-full py-4 px-6 text-base sm:text-lg font-bold rounded-full shadow-xs transition ${
              processing
                ? "bg-slate-300 text-slate-600 cursor-not-allowed"
                : "bg-[#0A1628] hover:bg-[#2563EB] text-white cursor-pointer"
            }`}
          >
            {processing
              ? "Connecting to Paystack…"
              : `Pay ₦${Number(company.annual_price || 0).toLocaleString("en-NG")} with Paystack`}
          </button>

          <p className="text-xs text-slate-500 text-center m-0">
            You will be redirected to Paystack to complete your payment securely.
          </p>
        </div>
      </div>
    </div>
  );
}