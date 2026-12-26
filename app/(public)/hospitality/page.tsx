"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedCanvasGraphic from "@/components/ProtectedCanvasGraphic";

type CurrencyCode = "NGN" | "USD";

const HERO_IMAGES = [
  {
    src: "/service-hospitality.jpg",
    title: "Hospitality Suite",
  },
  {
    src: "/service-hospitality.png",
    title: "Guest Operations",
  },
] as const;

function detectLocalCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "NGN";
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const locale = (navigator.language || "").toLowerCase();
    if (
      timeZone.toLowerCase().includes("lagos") ||
      timeZone.toLowerCase().includes("africa/") ||
      locale.endsWith("-ng") ||
      !locale.endsWith("-us")
    ) {
      return "NGN";
    }
    return "USD";
  } catch {
    return "NGN";
  }
}

interface PlanTier {
  code: "STARTER" | "GROWTH" | "ENTERPRISE";
  name: string;
  tagline: string;
  ngnPrice: string;
  usdPrice: string;
  limits: string;
  highlights: string[];
  featured?: boolean;
}

export default function HospitalityShowcasePage() {
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [heroIndex, setHeroIndex] = useState<number>(0);

  useEffect(() => {
    setCurrency(detectLocalCurrency());
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  const services = [
    {
      title: "Multi-Property & Branch Setup",
      desc: "Launch hotels, resorts, and vacation homes with isolated tenant branding, custom domains, and unlimited branches.",
      icon: "🏨",
      tag: "Deployment",
    },
    {
      title: "PMS, Room & Folio Migration",
      desc: "Zero-downtime transfer of room inventories, guest histories, advance deposits, and corporate ledgers.",
      icon: "📁",
      tag: "Migration",
    },
    {
      title: "Front-Desk & Staff Onboarding",
      desc: "Role-based training for receptionists, housekeeping, night auditors, F&B teams, and general managers.",
      icon: "🎓",
      tag: "Onboarding",
    },
    {
      title: "24/7 Hospitality Command Support",
      desc: "Round-the-clock escalation during peak check-in windows, weekend turnarounds, and night-audit closes.",
      icon: "🛠️",
      tag: "Support",
    },
    {
      title: "POS, Keycard & OTA Integrations",
      desc: "Connect restaurant POS, smart locks, CCTV, billing terminals, and multi-currency payment rails.",
      icon: "🔗",
      tag: "Integrations",
    },
    {
      title: "Automated Audits & Security",
      desc: "Immutable audit logs, role memberships, encrypted backups, and fast recovery across every property.",
      icon: "🔒",
      tag: "Security",
    },
    {
      title: "License Key & Quota Control",
      desc: "Issue, redeem, and extend subscription keys with automatic room, staff, and location entitlements.",
      icon: "🔑",
      tag: "Licensing",
    },
    {
      title: "On-Site Launch Engineers",
      desc: "Dedicated CTIS engineers for physical rollouts, Wi-Fi/printer tuning, and executive cutovers.",
      icon: "📍",
      tag: "On-Site",
    },
    {
      title: "Custom Hospitality Workflows",
      desc: "Tailored banquet billing, loyalty tiers, corporate contracts, and regional tax/VAT reporting.",
      icon: "🧩",
      tag: "Custom",
    },
  ];

  const tags = [
    "All",
    "Deployment",
    "Migration",
    "Onboarding",
    "Licensing",
    "Integrations",
    "Security",
  ];

  const plans: PlanTier[] = [
    {
      code: "STARTER",
      name: "Starter Property",
      tagline: "Boutique hotels & serviced apartments getting online fast.",
      ngnPrice: "₦185,000 / mo",
      usdPrice: "$149 / mo",
      limits: "Up to 15 rooms · 10 staff · 1 branch",
      highlights: [
        "Front-desk check-in & housekeeping board",
        "Guest folios & receipt printing",
        "License-key activation & client portal",
      ],
    },
    {
      code: "GROWTH",
      name: "Growth Group",
      tagline: "Multi-branch operators scaling occupancy and revenue.",
      ngnPrice: "₦420,000 / mo",
      usdPrice: "$349 / mo",
      limits: "Up to 60 rooms · 35 staff · 5 branches",
      highlights: [
        "Cross-property reporting & rate plans",
        "POS, payment & staff permission controls",
        "Priority onboarding & 30d/90d key renewals",
      ],
      featured: true,
    },
    {
      code: "ENTERPRISE",
      name: "Enterprise Chain",
      tagline: "Flagship resorts & chains needing custom domains and scale.",
      ngnPrice: "Custom / mo",
      usdPrice: "Custom / mo",
      limits: "500+ rooms · 250+ staff · Unlimited locations",
      highlights: [
        "Isolated custom domains & audit logs",
        "Dedicated migration & on-site launch team",
        "Multi-currency NGN, USD, EUR & GBP support",
      ],
    },
  ];

  const filteredServices =
    activeFilter === "All"
      ? services
      : services.filter((item) => item.tag === activeFilter);

  const currentHero = HERO_IMAGES[heroIndex];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A1628]">
      {/* HERO */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-24 pb-16 md:pt-28 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Hospitality &bull; Multi-Tenant SaaS
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0A1628]">
            Run every hotel and resort from{" "}
            <span className="text-[#2563EB]">one portal.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
            From instant license activation to multi-branch quotas, live
            renewal tracking, and 24/7 rollout care — built to turn property
            operations into predictable revenue.
          </p>

          <div className="flex flex-wrap gap-3.5 pt-1">
            <Link
              href="/auth/client/login?vertical=hospitality&mode=activate"
              className="bg-[#0A1628] text-white px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-800 transition shadow-xs"
            >
              Activate License &amp; Login
            </Link>
            <Link
              href="/client/hospitality"
              className="bg-[#2563EB] text-white px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-blue-700 transition shadow-xs"
            >
              Open Client Portal
            </Link>
            <Link
              href={`/pricing?currency=${currency}#checkout`}
              className="border border-slate-300 bg-white text-[#0A1628] px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-50 transition"
            >
              Compare Plans
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80 text-left">
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#0A1628]">
                99.9%
              </p>
              <p className="text-xs text-slate-500 font-medium">
                Control-plane uptime
              </p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#0A1628]">
                &lt; 5 min
              </p>
              <p className="text-xs text-slate-500 font-medium">
                Key-to-portal launch
              </p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#0A1628]">
                4 FX
              </p>
              <p className="text-xs text-slate-500 font-medium">
                NGN, USD, EUR, GBP
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            data-protected-media="true"
            onContextMenu={(e) => e.preventDefault()}
            className="relative h-[340px] sm:h-[400px] lg:h-[500px] w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs select-none"
          >
            <ProtectedCanvasGraphic
              key={currentHero.src}
              src={currentHero.src}
              alt="CentralCore Hospitality Command & Operations"
              title={currentHero.title}
              icon="🏨"
            />
            <div
              aria-hidden="true"
              onContextMenu={(e) => e.preventDefault()}
              className="absolute inset-0 z-10 bg-transparent"
            />
          </div>
        </div>
      </section>

      {/* 3-STEP LOGIN & ACTIVATION STRIP */}
      <section className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-7xl mx-auto bg-[#0A1628] text-white rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
              Self-Service Onboarding
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              From license key to live property in three steps
            </h2>
            <p className="text-sm text-slate-300">
              Already provisioned? Sign in directly to check quotas, branches,
              and renewal dates.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
              <span className="text-xs font-extrabold text-blue-300">
                01 · CLAIM
              </span>
              <p className="font-bold text-sm">Enter License Code</p>
              <p className="text-xs text-slate-300">
                Redeem your admin-issued key and create your owner login.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
              <span className="text-xs font-extrabold text-blue-300">
                02 · SYNC
              </span>
              <p className="font-bold text-sm">Tenant &amp; Quotas Active</p>
              <p className="text-xs text-slate-300">
                Rooms, staff caps, branches, and audit trails provision
                atomically.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
              <span className="text-xs font-extrabold text-blue-300">
                03 · OPERATE
              </span>
              <p className="font-bold text-sm">Manage in Client Portal</p>
              <p className="text-xs text-slate-300">
                Monitor renewals or stack extension keys anytime.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HOSPITALITY SERVICES CATALOG */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Hospitality Service Catalog
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              Everything Your Property Needs
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Filter by capability to see how CTIS supports launch, migration,
              and ongoing multi-branch operations.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {tags.map((tag) => {
              const active = activeFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setActiveFilter(tag)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-[#0A1628] text-white"
                      : "bg-white text-slate-700 border border-slate-200 hover:border-blue-300"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredServices.map((s) => (
              <div
                key={s.title}
                className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-3xl sm:text-4xl">{s.icon}</span>
                    <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                      {s.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                    {s.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                    {s.desc}
                  </p>
                </div>

                <Link
                  href="/auth/client/login?vertical=hospitality&mode=activate"
                  className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  Activate with license key &rarr;
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLANS & PORTAL CONVERSION */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                Subscription Tiers
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0A1628]">
                Built to Scale With Your Keys
              </h2>
            </div>

            <div className="inline-flex rounded-full border border-slate-200 p-1 bg-slate-50 self-start">
              {(["NGN", "USD"] as CurrencyCode[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    currency === code
                      ? "bg-[#0A1628] text-white"
                      : "text-slate-600 hover:text-[#0A1628]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {plans.map((tier) => (
              <div
                key={tier.code}
                className={`rounded-3xl p-7 border flex flex-col justify-between gap-6 ${
                  tier.featured
                    ? "bg-slate-50 border-[#2563EB] ring-1 ring-[#2563EB]/20"
                    : "bg-white border-slate-200"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                      {tier.code}
                    </span>
                    {tier.featured && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#2563EB] text-white">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl font-extrabold text-[#0A1628]">
                    {tier.name}
                  </h3>
                  <p className="text-3xl font-extrabold text-[#0A1628]">
                    {currency === "NGN" ? tier.ngnPrice : tier.usdPrice}
                  </p>
                  <p className="text-sm text-slate-600">{tier.tagline}</p>
                  <p className="text-xs font-semibold text-slate-700 bg-slate-100 rounded-xl px-3 py-2">
                    {tier.limits}
                  </p>
                  <ul className="space-y-2 text-sm text-slate-600">
                    {tier.highlights.map((item) => (
                      <li key={item}>&bull; {item}</li>
                    ))}
                  </ul>
                </div>

                <Link
                  href={`/auth/client/login?vertical=hospitality&mode=activate&plan=${tier.code}`}
                  className={`w-full py-3.5 px-5 rounded-full text-center text-sm font-bold transition ${
                    tier.featured
                      ? "bg-[#2563EB] text-white hover:bg-blue-700"
                      : "bg-[#0A1628] text-white hover:bg-slate-800"
                  }`}
                >
                  Login &amp; Redeem {tier.code} Key
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-12 md:p-14 text-center space-y-7 shadow-2xs">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            Partner With CTIS ({currency})
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
            Ready to Launch Your Hospitality Portal?
          </h2>

          <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Sign in to check your active subscription, redeem an extension key,
            or talk to our deployment engineers about a multi-property rollout.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center pt-2">
            <Link
              href="/auth/client/login?vertical=hospitality"
              className="bg-[#2563EB] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-blue-700 transition text-center"
            >
              Client Portal Login
            </Link>

            <Link
              href="/contact"
              className="bg-[#0A1628] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-slate-800 transition text-center"
            >
              Book Hospitality Demo
            </Link>

            <a
              href="mailto:support@ctistech.com?subject=Hospitality%20Quote%20Request&body=Hello%20CentralCore%20Team,%0D%0A%0D%0AI%20would%20like%20a%20quote%20for%20CentralCore%20Hospitality.%0D%0A%0D%0AThank%20you."
              className="border border-slate-300 bg-white text-[#0A1628] px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-100 transition text-center"
            >
              Request Quote
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}