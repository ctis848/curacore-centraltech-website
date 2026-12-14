"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

type Milestone = {
  phase: "Now Live" | "In Progress" | "Upcoming";
  timeframe: string;
  title: string;
  desc: string;
  deliverables: string[];
};

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/features", label: "Features" },
  { href: "/services", label: "Services" },
  { href: "/resources", label: "Resources" },
  { href: "/documentation", label: "Documentation" },
  { href: "/pricing", label: "Pricing" },
  { href: "/updates", label: "Updates" },
];

const milestones: Milestone[] = [
  {
    phase: "Now Live",
    timeframe: "Shipped",
    title: "16-Module CentralCore EMR & Portal Suite",
    desc: "Core clinical workflows, client & admin portals, automated currency switching, Paystack billing, and live traffic monitoring.",
    deliverables: [
      "16 clinical, billing, ward, LIS, PACS, and inventory modules",
      "Protected Client Portal & Admin Console with role access",
      "Multi-currency pricing checkout & live traffic strip",
    ],
  },
  {
    phase: "In Progress",
    timeframe: "Q1 2027",
    title: "Enhanced Lab, Pharmacy & Hospitality Sync",
    desc: "Deeper diagnostic turnaround tracking, automated stock alerts, and smoother CloudBeds & retail POS workflows.",
    deliverables: [
      "Faster laboratory result notifications & pharmacy reorder alerts",
      "Tighter hotel hospitality & custom retail POS operational sync",
      "Expanded user guides and video walkthroughs in Knowledge Hub",
    ],
  },
  {
    phase: "Upcoming",
    timeframe: "Q2 2027",
    title: "Expanded Analytics & Multi-Branch Controls",
    desc: "Executive reporting dashboards, centralized multi-site license controls, and expanded training guides.",
    deliverables: [
      "Cross-branch performance & utilization analytics views",
      "Centralized license allocation for multi-site hospital groups",
      "Searchable documentation & compliance reference library",
    ],
  },
];

export default function RoadmapPage() {
  const pathname = usePathname() ?? "/roadmap";
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628]">
      {/* TOP NAVIGATION */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-xs border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 shrink-0"
            onClick={() => setMobileOpen(false)}
          >
            <img
              src="/CTIS-LOGO-NanoGloss.jpg"
              alt="CTIS Technologies Logo"
              className="h-9 sm:h-10 w-auto object-contain rounded-md"
            />
            <span className="leading-tight">
              <span className="block font-extrabold text-base text-[#0A1628] tracking-tight">
                Central<span className="text-[#2563EB]">Core</span>
              </span>
              <span className="block text-[10px] font-semibold tracking-wider text-slate-500">
                Central Tech Information System
              </span>
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-4 xl:gap-5 text-sm font-semibold"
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
                onClick={() => setMobileOpen(false)}
                className="w-full text-center px-4 py-2.5 rounded-full bg-[#0A1628] hover:bg-[#2563EB] text-sm font-bold text-white transition"
              >
                Buy License
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="bg-white border-b border-slate-200 py-14 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              Product Direction &bull; CentralCore
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0A1628] m-0">
              Product <span className="text-[#2563EB]">Roadmap.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed m-0">
              See what we&apos;ve shipped for CentralCore and what&apos;s coming
              next for hospitals, clinics, hospitality, retail POS, and IT
              infrastructure teams.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-1">
              <Link
                href="/updates"
                className="bg-[#0A1628] hover:bg-slate-800 text-white px-7 py-3.5 rounded-full text-sm font-bold transition shadow-2xs"
              >
                View Release Notes
              </Link>
              <Link
                href="/pricing#checkout"
                className="border border-slate-300 bg-white hover:bg-slate-50 text-[#0A1628] px-7 py-3.5 rounded-full text-sm font-bold transition"
              >
                Buy License
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-[260px] sm:h-[320px] w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-2xs">
              <Image
                src="/hospital-bg.jpg"
                alt="CentralCore clinical and platform roadmap"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* MILESTONES GRID */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 flex-1">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="inline-block px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
              Delivery Stages
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] m-0">
              Where CentralCore Is Headed
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {milestones.map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs hover:border-blue-300 hover:-translate-y-0.5 transition flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
                      {item.phase}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {item.timeframe}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-[#0A1628] m-0">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-600 leading-relaxed m-0">
                    {item.desc}
                  </p>

                  <ul className="space-y-2 text-xs sm:text-sm text-slate-700 pl-4 m-0">
                    {item.deliverables.map((del) => (
                      <li key={del} className="leading-relaxed">
                        {del}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>

          {/* FEATURE REQUEST CTA */}
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center space-y-5 shadow-2xs">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Shape Future Releases
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              Have a Feature Request for Your Facility?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed m-0">
              Share your clinical, hospitality, POS, or infrastructure workflow
              needs with our product and engineering team.
            </p>
            <div className="flex flex-wrap gap-3.5 justify-center pt-2">
              <Link
                href="/contact"
                className="bg-[#2563EB] hover:bg-blue-700 text-white px-7 py-3.5 rounded-full text-sm font-bold transition shadow-2xs"
              >
                Request a Feature
              </Link>
              <Link
                href="/pricing#checkout"
                className="bg-[#0A1628] hover:bg-slate-800 text-white px-7 py-3.5 rounded-full text-sm font-bold transition"
              >
                View Pricing
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white text-[#0A1628] pt-16 pb-10 border-t border-slate-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                CentralCore EMR
              </div>
              <h3 className="text-xl font-extrabold text-[#0A1628] leading-snug m-0">
                Empowering Modern Healthcare
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm m-0">
                CentralCore EMR delivers secure, intelligent, and scalable
                medical record management for clinics, hospitals, and enterprise
                health networks.
              </p>
              <div className="pt-1">
                <Link
                  href="/contact"
                  className="inline-block px-6 py-3 bg-[#0A1628] hover:bg-slate-800 text-white rounded-full font-bold text-xs shadow-2xs transition"
                >
                  Contact Sales
                </Link>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A1628] m-0">
                Product
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600 list-none p-0 m-0">
                <li>
                  <Link href="/features" className="hover:text-[#2563EB] transition">
                    Features
                  </Link>
                </li>
                <li>
                  <Link href="/pricing" className="hover:text-[#2563EB] transition">
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/roadmap" className="hover:text-[#2563EB] transition">
                    Roadmap
                  </Link>
                </li>
                <li>
                  <Link href="/updates" className="hover:text-[#2563EB] transition">
                    Release Notes
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A1628] m-0">
                Contact
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600 list-none p-0 m-0">
                <li>
                  <a
                    href="mailto:info@ctistech.com"
                    className="hover:text-[#2563EB] transition"
                  >
                    info@ctistech.com
                  </a>
                </li>
                <li>
                  <a
                    href="mailto:support@ctistech.com"
                    className="hover:text-[#2563EB] transition"
                  >
                    support@ctistech.com
                  </a>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#2563EB] transition">
                    Contact Us
                  </Link>
                </li>
                <li className="text-slate-500">Lagos, Nigeria</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A1628] m-0">
                Compliance
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600 list-none p-0 m-0">
                <li>
                  <Link href="/privacy" className="hover:text-[#2563EB] transition">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-[#2563EB] transition">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/security" className="hover:text-[#2563EB] transition">
                    Security
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="text-center text-slate-500 mt-14 border-t border-slate-200 pt-6 text-xs font-medium">
            &copy; {new Date().getFullYear()} CentralCore EMR — All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}