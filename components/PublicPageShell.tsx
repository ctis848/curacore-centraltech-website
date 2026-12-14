"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/features", label: "Features" },
  { href: "/services", label: "Services" },
  { href: "/resources", label: "Resources" },
  { href: "/documentation", label: "Documentation" },
  { href: "/pricing", label: "Pricing" },
];

export default function PublicPageShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xs border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0"
            onClick={() => setMobileOpen(false)}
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
                  className={`py-1.5 px-3 rounded-full transition ${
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

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center p-2.5 rounded-xl border border-slate-200 bg-white text-[#0A1628] hover:bg-slate-50 transition cursor-pointer"
          >
            <span className="sr-only">Toggle menu</span>
            <div className="w-5 flex flex-col gap-1">
              <span
                className={`block h-0.5 w-5 bg-[#0A1628] transition-transform ${
                  mobileOpen ? "rotate-45 translate-y-1.5" : ""
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-[#0A1628] transition-opacity ${
                  mobileOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-[#0A1628] transition-transform ${
                  mobileOpen ? "-rotate-45 -translate-y-1.5" : ""
                }`}
              />
            </div>
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-xs">
            <nav aria-label="Mobile navigation" className="flex flex-col space-y-1">
              {navLinks.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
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
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full border border-slate-300 text-sm font-bold text-[#0A1628] hover:bg-slate-50 transition"
              >
                Login
              </Link>
              <Link
                href="/pricing#checkout"
                onClick={() => setMobileMenuClose(setMobileOpen)}
                className="w-full text-center px-4 py-2.5 rounded-full bg-[#0A1628] hover:bg-[#2563EB] text-sm font-bold text-white transition"
              >
                Buy License
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Page Body */}
      <div className="flex-1 flex flex-col">{children}</div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 px-4 sm:px-6 lg:px-8 text-sm text-slate-600">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white font-extrabold flex items-center justify-center text-sm">
                C
              </span>
              <span className="font-extrabold text-base text-[#0A1628]">
                CentralCore
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed m-0">
              Central Tech Information System Ltd. — Healthcare EMR, hospitality,
              retail POS, and enterprise IT infrastructure.
            </p>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0A1628] m-0">
              Platform
            </p>
            <ul className="space-y-1.5 list-none p-0 m-0 text-xs">
              <li><Link href="/products" className="hover:text-[#2563EB]">Products</Link></li>
              <li><Link href="/features" className="hover:text-[#2563EB]">Features</Link></li>
              <li><Link href="/services" className="hover:text-[#2563EB]">Services</Link></li>
              <li><Link href="/pricing" className="hover:text-[#2563EB]">Pricing</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0A1628] m-0">
              Resources
            </p>
            <ul className="space-y-1.5 list-none p-0 m-0 text-xs">
              <li><Link href="/resources" className="hover:text-[#2563EB]">Resources Hub</Link></li>
              <li><Link href="/documentation" className="hover:text-[#2563EB]">Documentation</Link></li>
              <li><Link href="/roadmap" className="hover:text-[#2563EB]">Product Roadmap</Link></li>
              <li><Link href="/release-notes" className="hover:text-[#2563EB]">Release Notes</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#0A1628] m-0">
              Legal &amp; Contact
            </p>
            <ul className="space-y-1.5 list-none p-0 m-0 text-xs">
              <li><Link href="/privacy" className="hover:text-[#2563EB]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-[#2563EB]">Terms of Service</Link></li>
              <li><Link href="/security" className="hover:text-[#2563EB]">Security &amp; Compliance</Link></li>
              <li><Link href="/support" className="hover:text-[#2563EB]">Support Center</Link></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="m-0">
            &copy; {new Date().getFullYear()} Central Tech Information System Ltd. All rights reserved.
          </p>
          <p className="m-0">https://www.ctistech.com</p>
        </div>
      </footer>
    </div>
  );
}

function setMobileMenuClose(setter: (val: boolean) => void) {
  setter(false);
}