"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/features", label: "Features" },
  { href: "/services", label: "Services" },
  { href: "/resources", label: "Resources" },
  { href: "/documentation", label: "Documentation" },
  { href: "/pricing", label: "Pricing" },
  { href: "/support", label: "Support" },
];

export default function SupportPage() {
  const pathname = usePathname() ?? "/support";
  const router = useRouter();
  const supabase = supabaseBrowser();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasSession, setHasSession] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (active) {
        setHasSession(Boolean(session?.user));
      }
    }

    checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        setHasSession(Boolean(session?.user));
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  async function handlePortalAccess() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session?.user) {
      router.push("/client");
    } else {
      router.push("/auth/client/login?next=/client");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xs border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="w-9 h-9 rounded-xl bg-[#2563EB] text-white font-extrabold flex items-center justify-center text-lg shadow-2xs">
              C
            </span>
            <span className="leading-tight">
              <span className="block font-extrabold text-base text-[#0A1628] tracking-tight">
                CentralCore
              </span>
              <span className="block text-[10px] font-bold tracking-wider uppercase text-slate-500">
                By CTIS Technology
              </span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 text-sm font-semibold"
          >
            {navLinks.map((item) => {
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`transition py-1.5 px-3 rounded-full ${
                    isActive
                      ? "bg-blue-50 text-[#2563EB] font-bold border border-blue-200"
                      : "text-slate-600 hover:text-[#0A1628]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-4 text-sm font-semibold shrink-0">
            <Link
              href="/auth/client/login"
              className="text-slate-700 hover:text-[#0A1628] transition px-2 py-1.5"
            >
              Login
            </Link>
            <Link
              href="/pricing#checkout"
              className="bg-[#0A1628] hover:bg-[#2563EB] text-white px-5 py-2.5 rounded-full font-bold transition shadow-2xs"
            >
              Buy License
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center p-2.5 rounded-xl border border-slate-200 bg-white text-[#0A1628] hover:bg-slate-50 transition cursor-pointer"
          >
            <span className="sr-only">Toggle menu</span>
            <div className="w-5 flex flex-col gap-1">
              <span
                className={`block h-0.5 w-5 bg-[#0A1628] transition-transform ${
                  mobileMenuOpen ? "rotate-45 translate-y-1.5" : ""
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-[#0A1628] transition-opacity ${
                  mobileMenuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-[#0A1628] transition-transform ${
                  mobileMenuOpen ? "-rotate-45 -translate-y-1.5" : ""
                }`}
              />
            </div>
          </button>
        </div>

        {/* Mobile Slide-Down Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-xs">
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {navLinks.map((item) => {
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                      isActive
                        ? "bg-blue-50 text-[#2563EB] border border-blue-200"
                        : "text-slate-700 hover:bg-slate-100 hover:text-[#0A1628]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-slate-200 flex flex-col gap-2.5">
              <Link
                href="/auth/client/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full border border-slate-300 text-sm font-bold text-[#0A1628] hover:bg-slate-50 transition"
              >
                Login
              </Link>
              <Link
                href="/pricing#checkout"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full bg-[#0A1628] hover:bg-[#2563EB] text-sm font-bold text-white transition"
              >
                Buy License
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200 py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Support &amp; Assistance
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-[#0A1628] m-0">
            CentralCore <span className="text-[#2563EB]">Support Center</span>
          </h1>

          <p className="text-base sm:text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed m-0">
            We&apos;re here to help you get the most out of CentralCore EMR,
            licensing, and clinical operations.
          </p>
        </div>
      </section>

      {/* Support Options Grid */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 flex-1">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Email Support */}
            <div className="bg-white rounded-3xl shadow-2xs p-8 sm:p-10 border border-slate-200 hover:border-blue-300 hover:-translate-y-0.5 transition flex flex-col justify-between">
              <div className="space-y-4 text-center">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-3xl">
                  🎧
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-[11px] font-bold uppercase tracking-wider">
                  Direct Inbox
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
                  Email Support
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md mx-auto m-0">
                  Get help from our expert team for onboarding, licensing,
                  troubleshooting, and implementation questions.
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-100 space-y-3 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                  support@ctistech.com
                </p>
                <a
                  href="mailto:support@ctistech.com?subject=CentralCore%20Support%20Request"
                  className="block w-full bg-[#0A1628] hover:bg-[#2563EB] text-white py-4 px-6 rounded-full text-sm sm:text-base font-bold transition shadow-2xs"
                >
                  Email Support Team &rarr;
                </a>
              </div>
            </div>

            {/* Phone Support */}
            <div className="bg-white rounded-3xl shadow-2xs p-8 sm:p-10 border border-slate-200 hover:border-blue-300 hover:-translate-y-0.5 transition flex flex-col justify-between">
              <div className="space-y-4 text-center">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-3xl">
                  📞
                </div>
                <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-[11px] font-bold uppercase tracking-wider">
                  Specialist Line
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
                  Phone Support
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md mx-auto m-0">
                  Speak directly with a specialist during business hours for
                  urgent clinical or deployment guidance.
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-100 text-center space-y-2">
                <a
                  href="tel:+2348059318564"
                  className="inline-block text-2xl sm:text-3xl font-extrabold text-[#0A1628] hover:text-[#2563EB] transition"
                >
                  +234 805 931 8564
                </a>
                <p className="text-xs sm:text-sm font-bold text-[#2563EB] m-0">
                  Mon–Fri · 9:00 AM – 6:00 PM
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200">
        <div className="max-w-5xl mx-auto bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-12 text-center space-y-6 shadow-2xs">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
            Account &amp; Licensing
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Need Help Now?
          </h2>

          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed m-0">
            Sign in with your client credentials to check active licenses, submit
            service requests, or contact our team directly.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <button
              type="button"
              onClick={handlePortalAccess}
              className="bg-[#2563EB] hover:bg-blue-700 text-white px-8 py-4 rounded-full text-sm sm:text-base font-bold shadow-2xs transition cursor-pointer"
            >
              {hasSession ? "Go to Client Portal" : "Client Login & Portal"}
            </button>
            <Link
              href="/contact"
              className="bg-[#0A1628] hover:bg-slate-800 text-white px-8 py-4 rounded-full text-sm sm:text-base font-bold shadow-2xs transition"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}