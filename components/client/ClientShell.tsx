"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";

const navItems = [
  { href: "/client/dashboard", label: "Dashboard" },
  { href: "/client/licenses", label: "Licenses" },
  { href: "/client/licenses/renew", label: "Renew Licenses" },
  { href: "/client/licenses/request", label: "Request License Key" },
  { href: "/client/licenses/transfer", label: "Transfer License" },
  { href: "/client/invoices", label: "Invoices" },
  { href: "/client/support", label: "Support" },
];

export function ClientShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const supabase = supabaseBrowser();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth/client/login");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] flex flex-col">
      {/* Top Navbar */}
      <header className="border-b border-slate-200 bg-white shadow-2xs sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="md:hidden inline-flex items-center justify-center rounded-xl p-2 text-[#0A1628] hover:bg-slate-100 transition"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle navigation"
            >
              <span className="block h-0.5 w-5 bg-[#0A1628] mb-1" />
              <span className="block h-0.5 w-5 bg-[#0A1628] mb-1" />
              <span className="block h-0.5 w-5 bg-[#0A1628]" />
            </button>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
              <span className="font-extrabold text-[#0A1628] tracking-tight text-sm sm:text-base">
                CentralCore <span className="text-[#2563EB]">Client Portal</span>
              </span>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-5">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-xs font-bold transition ${
                    active
                      ? "text-[#2563EB] bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200"
                      : "text-slate-600 hover:text-[#0A1628]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full bg-[#0A1628] px-4 py-1.5 text-xs font-bold text-white hover:bg-slate-800 transition shadow-2xs"
            >
              Logout
            </button>
          </nav>
        </div>

        {/* Mobile Slideout */}
        {open && (
          <div className="md:hidden border-t border-slate-200 bg-white">
            <nav className="flex flex-col px-4 py-3 space-y-2">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`text-xs font-bold block px-3 py-2 rounded-xl transition ${
                      active
                        ? "text-[#2563EB] bg-blue-50 border border-blue-200"
                        : "text-slate-700 hover:bg-slate-100 hover:text-[#0A1628]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 rounded-full bg-[#0A1628] px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 text-center transition"
              >
                Logout
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="mx-auto flex-1 w-full max-w-7xl px-4 sm:px-6 py-6">
        {children}
      </main>
    </div>
  );
}