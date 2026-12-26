"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PortalRoleToggle from "@/components/PortalRoleToggle";
import { supabaseBrowser } from "@/lib/supabase/client";

type Vertical = "medical" | "hospitality";
type AuthMode = "login" | "activate";

export default function ClientLogin() {
  const router = useRouter();
  const supabase = supabaseBrowser();

  const [vertical, setVertical] = useState<Vertical>("medical");
  const [mode, setMode] = useState<AuthMode>("login");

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

  const handleVerticalChange = (nextVertical: Vertical) => {
    setVertical(nextVertical);
    setErrorMsg("");
    setSuccessMsg("");
    if (nextVertical === "medical") {
      setMode("login");
    }
  };

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
      const defaultRoute = vertical === "hospitality" ? "/client/hospitality" : "/client";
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

      setSuccessMsg(
        data.message || "Hospitality subscription activated."
      );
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
            activate a hospitality license.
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
            <form onSubmit={handleLogin} className="space-y-5">
              {/* EMAIL */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="you@company.com"
                  className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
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
                  className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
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
                disabled={loading}
                className={`w-full py-3.5 px-6 text-sm font-bold rounded-full shadow-2xs transition cursor-pointer ${
                  loading
                    ? "bg-slate-400 cursor-not-allowed text-white"
                    : "bg-[#0A1628] hover:bg-slate-800 text-white"
                }`}
              >
                {loading
                  ? "Logging in..."
                  : vertical === "medical"
                    ? "Login (Medical)"
                    : "Login (Hospitality)"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleActivate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={licenseCode}
                  onChange={(e) => setLicenseCode(e.target.value)}
                  placeholder="License Code (e.g. LIC-ABC123)"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono uppercase"
                />
                <input
                  type="text"
                  required
                  value={propertyName}
                  onChange={(e) => setPropertyName(e.target.value)}
                  placeholder="Hotel / Property Name"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
                />
                <input
                  type="text"
                  value={tenantId}
                  onChange={(e) => setTenantId(e.target.value)}
                  placeholder="Tenant ID (optional)"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-mono"
                />
                <input
                  type="text"
                  value={customDomain}
                  onChange={(e) => setCustomDomain(e.target.value)}
                  placeholder="Domain (optional)"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
                />
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Owner / Billing Email"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
                />
                <select
                  value={primaryCurrency}
                  onChange={(e) =>
                    setPrimaryCurrency(e.target.value as "NGN" | "USD" | "EUR" | "GBP")
                  }
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
                >
                  <option value="NGN">NGN</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                </select>
              </div>

              <input
                type="text"
                value={branchesText}
                onChange={(e) => setBranchesText(e.target.value)}
                placeholder="Branches (comma-separated)"
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={ownerFullName}
                  onChange={(e) => setOwnerFullName(e.target.value)}
                  placeholder="Admin Full Name"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
                />
                <input
                  type="password"
                  minLength={8}
                  value={ownerPassword}
                  onChange={(e) => setOwnerPassword(e.target.value)}
                  placeholder="Admin Password (8+ chars)"
                  className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 text-sm font-bold rounded-full bg-[#0A1628] hover:bg-slate-800 text-white disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Activating..." : "Activate Hospitality Subscription"}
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