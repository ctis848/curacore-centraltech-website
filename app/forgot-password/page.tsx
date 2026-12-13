"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import AuthNavbar from "@/components/AuthNavbar";

export default function ForgotPasswordPage() {
  const supabase = supabaseBrowser();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("A password reset link has been sent to your email.");
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628]">
      <AuthNavbar />

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Account Recovery
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A1628] m-0">
              Forgot <span className="text-[#2563EB]">Password</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 m-0">
              Enter your account email and we will send you a password reset link.
            </p>
          </div>

          <form onSubmit={handleReset} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="Enter your email"
                className="w-full px-4 py-3 text-sm bg-white text-[#0A1628] border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#2563EB] hover:bg-blue-700 disabled:opacity-60 text-white py-3.5 px-6 rounded-full text-sm font-bold shadow-2xs transition"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          {message && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold text-center">
              {message}
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold text-center">
              {error}
            </div>
          )}

          <div className="pt-2 border-t border-slate-200 text-center">
            <a
              href="/login"
              className="text-xs font-bold text-[#2563EB] hover:underline"
            >
              Back to Login
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}