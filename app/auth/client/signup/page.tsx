"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const supabase = supabaseBrowser();

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSignup(e: any) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const form = new FormData(e.target);
    const company_name = form.get("company_name") as string;
    const email = form.get("email") as string;
    const password = form.get("password") as string;
    const confirm = form.get("confirm") as string;

    if (password !== confirm) {
      setMessage("Passwords do not match");
      setLoading(false);
      return;
    }

    // 1. Create user
    const { error: signupError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signupError) {
      setMessage(signupError.message);
      setLoading(false);
      return;
    }

    // 2. Login immediately
    const { data: loginData, error: loginError } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (loginError) {
      setMessage("Signup succeeded but login failed.");
      setLoading(false);
      return;
    }

    const user = loginData?.user;

    // SEND TO SERVER API FOR COMPANY LINKING
    if (user?.id) {
      await fetch("/api/auth/link-company", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_id: user.id,
          company_name,
        }),
      });
    }

    // 3. Redirect
    router.push("/auth/client/login");
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628]">
      {/* HOMEPAGE NAVBAR */}
      <Navbar />

      {/* HERO SECTION */}
      <div className="w-full bg-white border-b border-slate-200 mt-16 py-10 px-4">
        <div className="max-w-4xl mx-auto text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Onboarding
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Create Your <span className="text-[#2563EB]">Account</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto m-0">
            Register your organization to manage licenses, workstations, and billing in CentralCore.
          </p>
        </div>
      </div>

      {/* SIGNUP CARD */}
      <main className="flex-grow flex items-start justify-center px-4 py-12 sm:py-16">
        <form
          onSubmit={handleSignup}
          className="w-full max-w-md bg-white shadow-2xs rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-5"
        >
          <h2 className="text-2xl font-extrabold text-center text-[#0A1628] m-0">
            Get Started
          </h2>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Company / Hospital Name
            </label>
            <input
              name="company_name"
              type="text"
              placeholder="Company / Hospital Name"
              required
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Email
            </label>
            <input
              name="email"
              type="email"
              placeholder="you@company.com"
              required
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Password
            </label>
            <input
              name="password"
              type="password"
              placeholder="Create a password"
              required
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Confirm Password
            </label>
            <input
              name="confirm"
              type="password"
              placeholder="Confirm your password"
              required
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          {message && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold text-center p-3.5 rounded-xl">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 px-6 text-sm font-bold rounded-full shadow-2xs transition ${
              loading
                ? "bg-slate-400 cursor-not-allowed text-white"
                : "bg-[#2563EB] hover:bg-blue-700 text-white"
            }`}
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>

          <p className="text-center text-xs text-slate-600 pt-1 m-0">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => router.push("/auth/client/login")}
              className="font-bold text-[#2563EB] hover:underline"
            >
              Login
            </button>
          </p>
        </form>
      </main>
    </div>
  );
}