"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function ClientForgotPasswordPage() {
  const supabase = supabaseBrowser();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");

    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_APP_URL || "https://www.ctistech.com";

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim().toLowerCase(),
      {
        redirectTo: `${origin}/auth/client/reset-password`,
      }
    );

    if (error) {
      setMsg("Unable to send reset link. Try again.");
    } else {
      setMsg("If this email exists, a reset link has been sent.");
    }

    setLoading(false);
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
            CentralCore Client Portal
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Forgot <span className="text-[#2563EB]">Password</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto m-0">
            Enter your client account email and we&apos;ll send a link to reset
            your password.
          </p>
        </div>
      </div>

      {/* FORM CARD */}
      <main className="flex-grow flex items-start justify-center px-4 py-12 sm:py-16">
        <div className="w-full max-w-md bg-white shadow-2xs rounded-3xl p-6 sm:p-8 border border-slate-200">
          <h2 className="text-2xl font-extrabold text-center text-[#0A1628] mb-6 m-0">
            Reset Your Password
          </h2>

          {msg && (
            <div className="bg-blue-50 border border-blue-200 text-[#2563EB] text-xs font-bold text-center p-3.5 rounded-xl mb-4">
              {msg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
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

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 px-6 text-sm font-bold rounded-full shadow-2xs transition cursor-pointer ${
                loading
                  ? "bg-slate-400 cursor-not-allowed text-white"
                  : "bg-[#0A1628] hover:bg-slate-800 text-white"
              }`}
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          <p className="text-center text-xs text-slate-600 mt-6 m-0">
            Remembered your password?{" "}
            <Link
              href="/auth/client/login"
              className="font-bold text-[#2563EB] hover:underline"
            >
              Back to Login
            </Link>
          </p>
        </div>
      </main>

      {/* GLOBAL FOOTER */}
      <Footer />
    </div>
  );
}