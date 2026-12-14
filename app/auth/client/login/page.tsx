"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PortalRoleToggle from "@/components/PortalRoleToggle";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function ClientLogin() {
  const router = useRouter();
  const supabase = supabaseBrowser();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg("");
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
      const safeNext =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/client";

      router.push(safeNext);
    } catch (err) {
      console.error("Login error:", err);
      setErrorMsg("Network error. Please try again.");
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
            Sign in to access your licenses, workstation activations, billing,
            and invoices.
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
            Welcome Back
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
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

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