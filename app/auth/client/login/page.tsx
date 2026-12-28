"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PortalRoleToggle from "@/components/PortalRoleToggle";
import { supabaseBrowser } from "@/lib/supabase/client";

type Vertical = "medical" | "hospitality";
type AuthMode = "login" | "activate";

interface HospitalityAccessRecord {
  accessId: string;
  paymentReference: string;
  contactEmail: string;
  propertyName: string;
  planCode: string;
  status: string;
  expiresAt: string;
}

export default function ClientLogin() {
  const router = useRouter();
  const supabase = supabaseBrowser();

  const [vertical, setVertical] = useState<Vertical>("medical");
  const [mode, setMode] = useState<AuthMode>("login");

  // Hospitality ID-first gate state
  const [idGateTab, setIdGateTab] = useState<"verify" | "generate">("verify");
  const [accessIdInput, setAccessIdInput] = useState("");
  const [paymentRefInput, setPaymentRefInput] = useState("");
  const [verifyingAccessId, setVerifyingAccessId] = useState(false);
  const [generatingAccessId, setGeneratingAccessId] = useState(false);
  const [verifiedAccess, setVerifiedAccess] = useState<HospitalityAccessRecord | null>(null);
  const [accessGateError, setAccessGateError] = useState("");
  const [accessGateNotice, setAccessGateNotice] = useState("");

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Hospitality license activation state
  const [licenseCode, setLicenseCode] = useState("");
  const [propertyName, setPropertyName] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [primaryCurrency, setPrimaryCurrency] = useState<"NGN" | "USD" | "EUR" | "GBP">("NGN");
  const [branchesText, setBranchesText] = useState("Main Branch");
  const [ownerFullName, setOwnerFullName] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");

  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const verifyHospitalityId = async (candidateId: string) => {
    const cleanId = candidateId.trim().toUpperCase();
    if (!cleanId) {
      setAccessGateError("Enter your Hospitality ID Number first to unlock login.");
      return;
    }

    setVerifyingAccessId(true);
    setAccessGateError("");
    setAccessGateNotice("");

    try {
      const res = await fetch(
        `/api/hospitality/access-id?accessId=${encodeURIComponent(cleanId)}`,
        { cache: "no-store" }
      );
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.ok || !data?.access) {
        setVerifiedAccess(null);
        setAccessGateError(data?.error || "Invalid or expired Hospitality ID Number.");
        return;
      }

      const record: HospitalityAccessRecord = data.access;
      setVerifiedAccess(record);
      setAccessIdInput(record.accessId);
      setEmail(record.contactEmail || "");
      setContactEmail(record.contactEmail || "");
      setPropertyName(record.propertyName || "");
      setLicenseCode(record.paymentReference || "");
      setAccessGateNotice(
        `Hospitality ID ${record.accessId} verified for ${record.propertyName} (${record.planCode}). Login unlocked.`
      );
    } catch {
      setAccessGateError("Network error while verifying Hospitality ID.");
    } finally {
      setVerifyingAccessId(false);
    }
  };

  const generateHospitalityIdFromPayment = async (
    reference: string,
    hints?: { email?: string; propertyName?: string; planCode?: string }
  ) => {
    const cleanRef = reference.trim();
    if (!cleanRef) {
      setAccessGateError("Enter your successful Paystack reference to generate your ID.");
      return;
    }

    setGeneratingAccessId(true);
    setAccessGateError("");
    setAccessGateNotice("");

    try {
      const res = await fetch("/api/hospitality/access-id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: cleanRef,
          email: hints?.email || contactEmail.trim() || email.trim() || undefined,
          propertyName: hints?.propertyName || propertyName.trim() || undefined,
          planCode: hints?.planCode || "STARTER",
        }),
      });
      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.ok || !data?.access) {
        setAccessGateError(
          data?.error ||
            "Payment is not confirmed as successful yet. Your Hospitality ID is generated automatically once payment succeeds."
        );
        return;
      }

      const record: HospitalityAccessRecord = data.access;
      setVerifiedAccess(record);
      setAccessIdInput(record.accessId);
      setPaymentRefInput(record.paymentReference);
      setEmail(record.contactEmail || "");
      setContactEmail(record.contactEmail || "");
      setPropertyName(record.propertyName || "");
      setLicenseCode(record.paymentReference || "");
      setIdGateTab("verify");
      setAccessGateNotice(
        `Payment verified. Your Hospitality ID Number is ${record.accessId} — login is now unlocked.`
      );
    } catch {
      setAccessGateError("Network error while generating your Hospitality ID.");
    } finally {
      setGeneratingAccessId(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const urlVertical = params.get("vertical");
    const urlMode = params.get("mode");
    const urlAccessId = params.get("accessId");
    const urlRef =
      params.get("reference") || params.get("trxref") || params.get("ref");
    const urlEmail = params.get("email");
    const urlBrand = params.get("brand");
    const urlPlan = params.get("plan");

    if (urlVertical === "hospitality") {
      setVertical("hospitality");
    }
    if (urlMode === "activate") {
      setMode("activate");
    }
    if (urlEmail) {
      setEmail(urlEmail);
      setContactEmail(urlEmail);
    }
    if (urlBrand) {
      setPropertyName(urlBrand);
    }

    if (urlAccessId) {
      setVertical("hospitality");
      setAccessIdInput(urlAccessId.toUpperCase());
      void verifyHospitalityId(urlAccessId);
    } else if (urlRef && urlVertical === "hospitality") {
      setPaymentRefInput(urlRef);
      setIdGateTab("generate");
      void generateHospitalityIdFromPayment(urlRef, {
        email: urlEmail || undefined,
        propertyName: urlBrand || undefined,
        planCode: urlPlan || undefined,
      });
    }
  }, []);

  const handleVerticalChange = (nextVertical: Vertical) => {
    setVertical(nextVertical);
    setErrorMsg("");
    setSuccessMsg("");
    setAccessGateError("");
    if (nextVertical === "medical") {
      setMode("login");
    }
  };

  const isHospitalityGateLocked =
    vertical === "hospitality" && !verifiedAccess;

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isHospitalityGateLocked) {
      setErrorMsg("Present and verify your Hospitality ID Number first.");
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      const { data, error } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        setErrorMsg("Invalid email or password");
        setLoading(false);
        return;
      }

      if (!data.user) {
        setErrorMsg("Authentication failed");
        setLoading(false);
        return;
      }

      const params =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search)
          : null;
      const nextPath = params?.get("next");
      const defaultRoute =
        vertical === "hospitality"
          ? `/client/hospitality${
              verifiedAccess?.accessId
                ? `?accessId=${encodeURIComponent(verifiedAccess.accessId)}`
                : ""
            }`
          : "/client";
      const safeNext =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : defaultRoute;

      router.push(safeNext);
      router.refresh();
    } catch (err) {
      console.error("Login error:", err);
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleActivate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isHospitalityGateLocked) {
      setErrorMsg("Present and verify your Hospitality ID Number first.");
      return;
    }

    setErrorMsg("");
    setSuccessMsg("");
    setLoading(true);

    const branches = branchesText
      .split(",")
      .map((b) => b.trim())
      .filter(Boolean);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (session?.access_token) {
        headers.Authorization = `Bearer ${session.access_token}`;
      }

      const normalizedEmail = contactEmail.trim().toLowerCase();

      const res = await fetch("/api/license/redeem", {
        method: "POST",
        credentials: "include",
        headers,
        body: JSON.stringify({
          licenseCode: licenseCode.trim().toUpperCase(),
          propertyName: propertyName.trim(),
          tenantId: tenantId.trim() || undefined,
          customDomain: customDomain.trim() || undefined,
          contactEmail: normalizedEmail,
          primaryCurrency,
          branches: branches.length ? branches : ["Main Branch"],
          ownerFullName: ownerFullName.trim() || undefined,
          ownerEmail: normalizedEmail,
          ownerPassword: ownerPassword || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || `Activation failed (${res.status}).`);
        return;
      }

      await supabase.auth.refreshSession().catch(() => null);

      const {
        data: { session: refreshedSession },
      } = await supabase.auth.getSession();

      setSuccessMsg(data.message || "Hospitality subscription activated.");
      setEmail(normalizedEmail);
      setLicenseCode("");
      setOwnerPassword("");

      if (refreshedSession) {
        router.push("/client/hospitality");
        router.refresh();
        return;
      }

      setMode("login");
    } catch {
      setErrorMsg("Network error during activation.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628]">
      {/* HOMEPAGE NAVBAR */}
      <Navbar />

      {/* HERO SECTION */}
      <div className="w-full bg-white border-b border-slate-200 mt-16 py-10 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Client Portal
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Client Portal <span className="text-[#2563EB]">Login</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto m-0">
            Choose whether you are signing in for Medical or Hospitality, or
            present your Hospitality ID Number to unlock login.
          </p>
          <div className="pt-2 flex justify-center">
            <PortalRoleToggle />
          </div>
        </div>
      </div>

      {/* LOGIN CARD */}
      <main className="flex-grow flex items-start justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-lg bg-white shadow-2xs rounded-3xl p-6 sm:p-8 border border-slate-200">
          {/* VERTICAL SELECTOR: MEDICAL VS HOSPITALITY */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl mb-5">
            <button
              type="button"
              onClick={() => handleVerticalChange("medical")}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                vertical === "medical"
                  ? "bg-[#0A1628] text-white shadow-2xs"
                  : "text-slate-600 hover:text-[#0A1628]"
              }`}
            >
              Medical
            </button>
            <button
              type="button"
              onClick={() => handleVerticalChange("hospitality")}
              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition cursor-pointer ${
                vertical === "hospitality"
                  ? "bg-[#0A1628] text-white shadow-2xs"
                  : "text-slate-600 hover:text-[#0A1628]"
              }`}
            >
              Hospitality
            </button>
          </div>

          {/* HOSPITALITY ID-FIRST GATE */}
          {vertical === "hospitality" && (
            <div className="mb-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
                  Step 1 · Hospitality ID Required
                </span>
                {verifiedAccess && (
                  <button
                    type="button"
                    onClick={() => {
                      setVerifiedAccess(null);
                      setAccessGateNotice("");
                    }}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    Change ID
                  </button>
                )}
              </div>

              {!verifiedAccess ? (
                <>
                  <div className="grid grid-cols-2 gap-1.5 bg-white p-1 rounded-xl border border-slate-200 text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => {
                        setIdGateTab("verify");
                        setAccessGateError("");
                      }}
                      className={`py-2 rounded-lg transition cursor-pointer ${
                        idGateTab === "verify"
                          ? "bg-[#0A1628] text-white"
                          : "text-slate-600 hover:text-[#0A1628]"
                      }`}
                    >
                      Present ID Number
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIdGateTab("generate");
                        setAccessGateError("");
                      }}
                      className={`py-2 rounded-lg transition cursor-pointer ${
                        idGateTab === "generate"
                          ? "bg-[#0A1628] text-white"
                          : "text-slate-600 hover:text-[#0A1628]"
                      }`}
                    >
                      Paid? Auto-Generate ID
                    </button>
                  </div>

                  {idGateTab === "verify" ? (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={accessIdInput}
                        onChange={(e) => setAccessIdInput(e.target.value.toUpperCase())}
                        placeholder="HSP-XXXXXX-XXXX"
                        className="flex-1 px-3.5 py-2.5 text-sm font-mono uppercase bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                      <button
                        type="button"
                        disabled={verifyingAccessId}
                        onClick={() => void verifyHospitalityId(accessIdInput)}
                        className="px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer whitespace-nowrap"
                      >
                        {verifyingAccessId ? "Checking..." : "Unlock Login"}
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={paymentRefInput}
                        onChange={(e) => setPaymentRefInput(e.target.value)}
                        placeholder="Paystack Reference (e.g. CC-1735...)"
                        className="flex-1 px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                      <button
                        type="button"
                        disabled={generatingAccessId}
                        onClick={() =>
                          void generateHospitalityIdFromPayment(paymentRefInput)
                        }
                        className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-60 transition cursor-pointer whitespace-nowrap"
                      >
                        {generatingAccessId ? "Generating..." : "Generate ID"}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-950 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-emerald-800">ID Verified</span>
                    <span className="font-mono font-extrabold text-sm">
                      {verifiedAccess.accessId}
                    </span>
                  </div>
                  <p>
                    {verifiedAccess.propertyName} · {verifiedAccess.planCode}
                  </p>
                </div>
              )}

              {accessGateNotice && (
                <p className="text-xs font-semibold text-emerald-700">
                  {accessGateNotice}
                </p>
              )}
              {accessGateError && (
                <p className="text-xs font-semibold text-rose-700">
                  {accessGateError}
                </p>
              )}
            </div>
          )}

          {/* HOSPITALITY MODE SWITCH */}
          {vertical === "hospitality" && (
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-5">
              <span className="text-xs font-semibold text-slate-500">
                Hospitality Workspace
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMode("login");
                    setErrorMsg("");
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    mode === "login"
                      ? "bg-[#2563EB] text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode("activate");
                    setErrorMsg("");
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    mode === "activate"
                      ? "bg-[#2563EB] text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  Redeem License
                </button>
              </div>
            </div>
          )}

          <h2 className="text-2xl font-extrabold text-center text-[#0A1628] mb-6 m-0">
            {mode === "activate" ? "Activate Hospitality License" : "Welcome Back"}
          </h2>

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold text-center p-3.5 rounded-xl mb-4">
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold text-center p-3.5 rounded-xl mb-4">
              {errorMsg}
            </div>
          )}

          {mode === "login" ? (
            <form
              onSubmit={handleLogin}
              className={`space-y-5 ${isHospitalityGateLocked ? "opacity-55" : ""}`}
            >
              {/* EMAIL */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="you@company.com"
                  disabled={isHospitalityGateLocked}
                  className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {/* PASSWORD */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Password
                </label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  disabled={isHospitalityGateLocked}
                  className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              {/* FORGOT PASSWORD */}
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => router.push("/auth/client/forgot-password")}
                  className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              {/* LOGIN BUTTON */}
              <button
                type="submit"
                disabled={loading || isHospitalityGateLocked}
                className={`w-full py-3.5 px-6 text-sm font-bold rounded-full shadow-2xs transition cursor-pointer ${
                  loading || isHospitalityGateLocked
                    ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                    : "bg-[#0A1628] hover:bg-slate-800 text-white"
                }`}
              >
                {isHospitalityGateLocked
                  ? "Locked — Present Hospitality ID First"
                  : loading
                    ? "Logging in..."
                    : vertical === "medical"
                      ? "Login (Medical)"
                      : "Login (Hospitality)"}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleActivate}
              className={`space-y-4 ${isHospitalityGateLocked ? "opacity-55" : ""}`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  disabled={isHospitalityGateLocked}
                  value={licenseCode}
                  onChange={(e) => setLicenseCode(e.target.value)}
                  placeholder="License Code (e.g. LIC-ABC123)"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono uppercase disabled:bg-slate-100"
                />
                <input
                  type="text"
                  required
                  disabled={isHospitalityGateLocked}
                  value={propertyName}
                  onChange={(e) => setPropertyName(e.target.value)}
                  placeholder="Hotel / Property Name"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm disabled:bg-slate-100"
                />
                <input
                  type="text"
                  disabled={isHospitalityGateLocked}
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value)}
                  placeholder="Tenant ID (optional)"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono disabled:bg-slate-100"
                />
                <input
                  type="text"
                  disabled={isHospitalityGateLocked}
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  placeholder="Domain (optional)"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm disabled:bg-slate-100"
                />
                <input
                  type="email"
                  required
                  disabled={isHospitalityGateLocked}
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Owner / Billing Email"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm disabled:bg-slate-100"
                />
                <select
                  disabled={isHospitalityGateLocked}
                  value={primaryCurrency}
                  onChange={(e) =>
                    setPrimaryCurrency(
                      e.target.value as "NGN" | "USD" | "EUR" | "GBP"
                    )
                  }
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white disabled:bg-slate-100"
                >
                  <option value="NGN">NGN</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>

              <input
                type="text"
                disabled={isHospitalityGateLocked}
                value={branchesText}
                onChange={(e) => setBranchesText(e.target.value)}
                placeholder="Branches (comma-separated)"
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm disabled:bg-slate-100"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  disabled={isHospitalityGateLocked}
                  value={ownerFullName}
                  onChange={(e) => setOwnerFullName(e.target.value)}
                  placeholder="Admin Full Name"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm disabled:bg-slate-100"
                />
                <input
                  type="password"
                  minLength={8}
                  disabled={isHospitalityGateLocked}
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  placeholder="Admin Password (8+ chars)"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm disabled:bg-slate-100"
                />
              </div>

              <button
                type="submit"
                disabled={loading || isHospitalityGateLocked}
                className="w-full py-3.5 px-6 text-sm font-bold rounded-full bg-[#0A1628] hover:bg-slate-800 text-white disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer"
              >
                {isHospitalityGateLocked
                  ? "Locked — Present Hospitality ID First"
                  : loading
                    ? "Activating..."
                    : "Activate Hospitality Subscription"}
              </button>
            </form>
          )}

          {/* SIGNUP LINK */}
          <p className="text-center text-xs text-slate-600 mt-6 m-0">
            Don’t have an account?{" "}
            <button
              type="button"
              onClick={() => router.push("/auth/client/signup")}
              className="font-bold text-[#2563EB] hover:underline cursor-pointer"
            >
              Create one
            </button>
          </p>
        </div>
      </main>

      {/* GLOBAL FOOTER */}
      <Footer />
    </div>
  );
}