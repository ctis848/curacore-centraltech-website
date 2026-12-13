"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PortalRoleToggle from "@/components/PortalRoleToggle";

export default function AdminLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        window.location.href = "/admin";
      } else {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.error || "Invalid credentials");
      }
    } catch {
      setErrorMsg("Unable to reach server. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628]">
      {/* GLOBAL NAVBAR */}
      <Navbar />

      {/* HERO SECTION */}
      <div className="w-full bg-white border-b border-slate-200 mt-16 py-10 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Administration
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
            CentralCore Admin <span className="text-[#2563EB]">Portal</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto m-0">
            Sign in with your administrator credentials to manage organizations, licenses, billing, and support.
          </p>
          <div className="pt-2 flex justify-center">
            <PortalRoleToggle />
          </div>
        </div>
      </div>

      {/* LOGIN CARD */}
      <main className="flex-grow flex items-start justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-md bg-white shadow-2xs rounded-3xl p-6 sm:p-8 border border-slate-200">
          <h2 className="text-2xl font-extrabold text-center text-[#0A1628] mb-6 m-0">
            Admin Login
          </h2>

          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold text-center p-3.5 rounded-xl mb-4">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            {/* EMAIL */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Email
              </label>
              <input
                type="email"
                placeholder="admin@company.com"
                className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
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
                autoComplete="current-password"
                required
              />
            </div>

            {/* FORGOT PASSWORD */}
            <div className="text-right">
              <a
                href="/auth/admin/forgot-password"
                className="text-xs font-bold text-[#2563EB] hover:underline"
              >
                Forgot Password?
              </a>
            </div>

            {/* LOGIN BUTTON */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 px-6 text-sm font-bold rounded-full shadow-2xs transition ${
                loading
                  ? "bg-slate-400 cursor-not-allowed text-white"
                  : "bg-[#0A1628] hover:bg-slate-800 text-white"
              }`}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          {/* RETURN TO HOME */}
          <p className="text-center text-xs text-slate-600 mt-6 m-0">
            <a
              href="/"
              className="font-bold text-[#2563EB] hover:underline"
            >
              Return to Home Page
            </a>
          </p>
        </div>
      </main>

      {/* GLOBAL FOOTER */}
      <Footer />
    </div>
  );
}