"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProtectedCanvasGraphic from "@/components/ProtectedCanvasGraphic";

type CurrencyCode = "NGN" | "USD";
type PlanCode = "STARTER" | "GROWTH" | "ENTERPRISE";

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

const PLAN_AMOUNTS_NGN: Record<PlanCode, number> = {
  STARTER: 185000,
  GROWTH: 420000,
  ENTERPRISE: 0,
};

function detectLocalCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "NGN";
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const locale = (navigator.language || "").toLowerCase();
    if (
      timeZone.toLowerCase().includes("lagos") ||
      timeZone.toLowerCase().includes("africa/") ||
      locale.endsWith("-ng")
    ) {
      return "NGN";
    }
    return "USD";
  } catch {
    return "NGN";
  }
}

interface PlanTier {
  code: PlanCode;
  name: string;
  tagline: string;
  ngnPrice: string;
  usdPrice: string;
  limits: string;
  highlights: string[];
  featured?: boolean;
}

export default function HospitalityShowcasePage() {
  const router = useRouter();
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [heroIndex, setHeroIndex] = useState<number>(0);

  // Demo download count state
  const [demoDownloadCount, setDemoDownloadCount] = useState<number>(0);
  const [downloadingDemo, setDownloadingDemo] = useState<boolean>(false);

  // Payment-first gate state
  const [paidRefs, setPaidRefs] = useState<Partial<Record<PlanCode, string>>>({});
  const [checkoutPlan, setCheckoutPlan] = useState<PlanTier | null>(null);
  const [billingEmail, setBillingEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [paying, setPaying] = useState(false);

  // 1-week seeded demo launcher modal state
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoPropertyName, setDemoPropertyName] = useState("");
  const [demoEmail, setDemoEmail] = useState("");
  const [demoPlan, setDemoPlan] = useState<PlanCode>("STARTER");
  const [launchingDemo, setLaunchingDemo] = useState(false);

  const [verifyRefInput, setVerifyRefInput] = useState("");
  const [verifyingRef, setVerifyingRef] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  useEffect(() => {
    setCurrency(detectLocalCurrency());
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/demo/hospitality/downloads", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.ok && typeof data.total === "number") {
          setDemoDownloadCount(data.total);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, []);

  async function handleDownloadDemoKit(plan: PlanCode = "STARTER") {
    setDownloadingDemo(true);
    setPaymentError(null);
    try {
      const res = await fetch("/api/demo/hospitality/downloads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planCode: plan,
          asset: "centralcore-hospitality-7day-demo",
          contactEmail: demoEmail.trim() || billingEmail.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok && typeof data.total === "number") {
        setDemoDownloadCount(data.total);
      } else {
        setDemoDownloadCount((prev) => prev + 1);
      }

      const bundle = {
        product: "CentralCore Hospitality 1-Week Seeded Demo",
        planPreset: plan,
        trialDays: 7,
        demoUrl: `${window.location.origin}/demo/hospitality?plan=${plan}`,
        upgradeUrl: `${window.location.origin}/hospitality?plan=${plan}#plans`,
        generatedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(bundle, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `centralcore-hospitality-demo-${plan.toLowerCase()}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setPaymentNotice(
        `Demo kit downloaded for ${plan}. Launch the 7-day sandbox anytime or pay via link to bind your custom domain.`
      );
    } catch {
      setPaymentError("Could not record demo download right now.");
    } finally {
      setDownloadingDemo(false);
    }
  }

  async function verifyPaymentReference(reference: string, planHint?: string) {
    const cleanRef = reference.trim();
    if (!cleanRef) {
      setPaymentError("Enter a Paystack payment reference to verify.");
      return;
    }

    setVerifyingRef(true);
    setPaymentError(null);
    setPaymentNotice(null);

    try {
      const res = await fetch(
        `/api/payments/status?reference=${encodeURIComponent(cleanRef)}`,
        { cache: "no-store" }
      );
      const data = await res.json();

      if (res.ok && data.paid) {
        const rawPlan = String(data.plan || planHint || "STARTER").toUpperCase();
        const resolvedPlan: PlanCode =
          rawPlan === "GROWTH" || rawPlan === "ENTERPRISE"
            ? rawPlan
            : "STARTER";

        setPaidRefs((prev) => ({ ...prev, [resolvedPlan]: cleanRef }));
        setPaymentNotice(
          `Payment verified (${cleanRef}). Login & Redeem is now unlocked for ${resolvedPlan}.`
        );
      } else {
        setPaymentError(
          "Payment has not been received yet. Complete payment first before accessing Login & Redeem."
        );
      }
    } catch {
      setPaymentError("Could not verify payment status right now.");
    } finally {
      setVerifyingRef(false);
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("reference") || params.get("trxref");
    const plan = params.get("plan") || undefined;
    if (ref) {
      setVerifyRefInput(ref);
      void verifyPaymentReference(ref, plan);
    }
  }, []);

  function openCheckoutModal(tier: PlanTier) {
    if (tier.code === "ENTERPRISE") {
      window.location.href = "/contact?plan=ENTERPRISE&vertical=hospitality";
      return;
    }
    setPaymentError(null);
    setPaymentNotice(null);
    setCheckoutPlan(tier);
    setQuantity(1);
  }

  async function handleCheckoutSubmit(e: FormEvent) {
    e.preventDefault();
    if (!checkoutPlan) return;

    const unitAmount = PLAN_AMOUNTS_NGN[checkoutPlan.code];
    const safeQty = Math.max(1, Number(quantity) || 1);
    const totalAmount = unitAmount * safeQty;

    setPaying(true);
    setPaymentError(null);

    try {
      const res = await fetch("/api/payments/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: billingEmail.trim(),
          companyName: companyName.trim(),
          plan: checkoutPlan.code,
          quantity: safeQty,
          amount: totalAmount,
          type: "NEW_LICENSE_PURCHASE",
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success || !data.authorization_url) {
        setPaymentError(data.error || "Unable to initialize Paystack checkout.");
        return;
      }

      window.location.href = data.authorization_url;
    } catch {
      setPaymentError("Network error while initializing payment.");
    } finally {
      setPaying(false);
    }
  }

  function openDemoModal(plan: PlanCode = "STARTER") {
    setPaymentError(null);
    setPaymentNotice(null);
    setDemoPlan(plan);
    setDemoModalOpen(true);
  }

  function handleDemoLaunchSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanProperty = demoPropertyName.trim();
    const cleanEmail = demoEmail.trim();
    if (!cleanProperty || !cleanEmail) return;

    setLaunchingDemo(true);
    const query = new URLSearchParams({
      autolaunch: "1",
      property: cleanProperty,
      email: cleanEmail,
      plan: demoPlan,
    });
    router.push(`/demo/hospitality?${query.toString()}`);
  }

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
            <a
              href="#plans"
              className="bg-[#0A1628] text-white px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-800 transition shadow-xs"
            >
              Pay &amp; Unlock Activation
            </a>
            <button
              type="button"
              onClick={() => openDemoModal("STARTER")}
              className="bg-[#2563EB] text-white px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-blue-700 transition shadow-xs cursor-pointer"
            >
              Launch 1-Week Demo
            </button>
            <button
              type="button"
              disabled={downloadingDemo}
              onClick={() => void handleDownloadDemoKit("STARTER")}
              className="border border-slate-300 bg-white text-[#0A1628] px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-50 disabled:opacity-60 transition cursor-pointer"
            >
              {downloadingDemo
                ? "Preparing Kit..."
                : `Download Demo (${demoDownloadCount.toLocaleString()})`}
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-200/80 text-left">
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
                7 Days
              </p>
              <p className="text-xs text-slate-500 font-medium">
                Seeded trial sandbox
              </p>
            </div>
            <div>
              <p className="text-xl sm:text-2xl font-extrabold text-[#2563EB]">
                {demoDownloadCount.toLocaleString()}
              </p>
              <p className="text-xs text-slate-500 font-medium">
                Demo downloads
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

      {/* 3-STEP PAYMENT-FIRST ACTIVATION STRIP */}
      <section className="px-4 sm:px-6 lg:px-8 pb-16">
        <div className="max-w-7xl mx-auto bg-[#0A1628] text-white rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
              Payment-First &amp; 1-Week Demo
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Try a seeded 1-week demo or unlock with payment
            </h2>
            <p className="text-sm text-slate-300">
              {demoDownloadCount.toLocaleString()} demo launches &amp; downloads
              recorded. Pay via the upgrade link to bind a custom domain.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
              <span className="text-xs font-extrabold text-blue-300">
                01 · DEMO OR PAY
              </span>
              <p className="font-bold text-sm">Launch 7-Day Trial</p>
              <p className="text-xs text-slate-300">
                Enter your hotel name and email to auto-seed rooms and folios.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
              <span className="text-xs font-extrabold text-blue-300">
                02 · UPGRADE LINK
              </span>
              <p className="font-bold text-sm">Pay via Paystack</p>
              <p className="text-xs text-slate-300">
                Click the payment link inside your demo before or after 7 days.
              </p>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
              <span className="text-xs font-extrabold text-blue-300">
                03 · CUSTOM DOMAIN
              </span>
              <p className="font-bold text-sm">Activate Live Portal</p>
              <p className="text-xs text-slate-300">
                Bind your own domain once payment is verified.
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

                <a
                  href="#plans"
                  className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1"
                >
                  Pay &amp; activate with license key &rarr;
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PLANS & PAYMENT-FIRST GATE */}
      <section id="plans" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                Subscription Tiers
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0A1628]">
                Pay First to Unlock Login &amp; Redeem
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

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
            <div className="text-xs sm:text-sm text-slate-700">
              <span className="font-bold text-[#0A1628]">
                Already completed payment?
              </span>{" "}
              Verify your Paystack reference to unlock Login &amp; Redeem.
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <input
                type="text"
                value={verifyRefInput}
                onChange={(e) => setVerifyRefInput(e.target.value)}
                placeholder="CC-1735..."
                className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <button
                type="button"
                disabled={verifyingRef}
                onClick={() => void verifyPaymentReference(verifyRefInput)}
                className="px-4 py-2 rounded-xl bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer whitespace-nowrap"
              >
                {verifyingRef ? "Verifying..." : "Verify Payment"}
              </button>
            </div>
          </div>

          {paymentNotice && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
              {paymentNotice}
            </div>
          )}

          {paymentError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold">
              {paymentError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {plans.map((tier) => {
              const verifiedRef = paidRefs[tier.code];
              const isUnlocked = Boolean(verifiedRef);

              return (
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

                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => openCheckoutModal(tier)}
                      className={`w-full py-3.5 px-5 rounded-full text-center text-sm font-bold transition cursor-pointer ${
                        tier.featured
                          ? "bg-[#2563EB] text-white hover:bg-blue-700"
                          : "bg-[#0A1628] text-white hover:bg-slate-800"
                      }`}
                    >
                      {tier.code === "ENTERPRISE"
                        ? "Contact Sales to Pay"
                        : isUnlocked
                          ? `Paid · ${verifiedRef}`
                          : `Pay First (${currency === "NGN" ? tier.ngnPrice : tier.usdPrice})`}
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => openDemoModal(tier.code)}
                        className="py-2.5 px-3 rounded-full text-center text-xs font-bold border border-blue-200 bg-blue-50 text-[#2563EB] hover:bg-blue-100 transition cursor-pointer"
                      >
                        1-Week Demo
                      </button>
                      <button
                        type="button"
                        disabled={downloadingDemo}
                        onClick={() => void handleDownloadDemoKit(tier.code)}
                        className="py-2.5 px-3 rounded-full text-center text-xs font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition cursor-pointer"
                      >
                        Download ({demoDownloadCount})
                      </button>
                    </div>

                    {isUnlocked && verifiedRef ? (
                      <Link
                        href={`/auth/client/login?vertical=hospitality&mode=activate&plan=${tier.code}&ref=${encodeURIComponent(verifiedRef)}`}
                        className="block w-full py-3 px-5 rounded-full text-center text-sm font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition"
                      >
                        Login &amp; Redeem {tier.code} Key
                      </Link>
                    ) : (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="w-full py-3 px-5 rounded-full text-center text-sm font-bold bg-slate-200 text-slate-500 cursor-not-allowed"
                      >
                        Locked — Pay First to Login &amp; Redeem
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CHECKOUT MODAL */}
      {checkoutPlan && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 sm:p-7 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  Step 1 · Payment Required
                </p>
                <h3 className="text-xl font-extrabold text-[#0A1628] mt-1">
                  Pay for {checkoutPlan.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutPlan(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Billing Email
                </label>
                <input
                  type="email"
                  required
                  value={billingEmail}
                  onChange={(e) => setBillingEmail(e.target.value)}
                  placeholder="billing@hotel.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Company / Property Name
                </label>
                <input
                  type="text"
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Grand Lagoon Hotels"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  License Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, Number(e.target.value) || 1))
                  }
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-600">
                  Total (NGN Paystack)
                </span>
                <span className="font-extrabold text-[#0A1628]">
                  ₦
                  {(
                    PLAN_AMOUNTS_NGN[checkoutPlan.code] * quantity
                  ).toLocaleString()}
                </span>
              </div>

              <button
                type="submit"
                disabled={paying}
                className="w-full py-3.5 px-5 rounded-full bg-[#2563EB] text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
              >
                {paying ? "Redirecting to Paystack..." : "Continue to Paystack"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 1-WEEK SEEDED DEMO MODAL */}
      {demoModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 sm:p-7 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                  7-Day Seeded Sandbox &bull; {demoDownloadCount.toLocaleString()}{" "}
                  Downloads
                </p>
                <h3 className="text-xl font-extrabold text-[#0A1628] mt-1">
                  Launch 1-Week Hospitality Demo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold cursor-pointer"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleDemoLaunchSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hotel / Property Name
                </label>
                <input
                  type="text"
                  required
                  value={demoPropertyName}
                  onChange={(e) => setDemoPropertyName(e.target.value)}
                  placeholder="Grand Lagoon Resort"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Manager Email (for Trial &amp; Upgrade Link)
                </label>
                <input
                  type="email"
                  required
                  value={demoEmail}
                  onChange={(e) => setDemoEmail(e.target.value)}
                  placeholder="manager@hotel.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Demo Tier Preset
                </label>
                <select
                  value={demoPlan}
                  onChange={(e) => setDemoPlan(e.target.value as PlanCode)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                >
                  <option value="STARTER">STARTER (15 rooms · 10 staff)</option>
                  <option value="GROWTH">GROWTH (60 rooms · 35 staff)</option>
                  <option value="ENTERPRISE">ENTERPRISE (Unlimited)</option>
                </select>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="submit"
                  disabled={launchingDemo}
                  className="flex-1 py-3.5 px-5 rounded-full bg-[#2563EB] text-white text-sm font-bold hover:bg-blue-700 disabled:opacity-60 transition cursor-pointer"
                >
                  {launchingDemo
                    ? "Launching Demo..."
                    : "Auto-Launch 1-Week Demo"}
                </button>
                <button
                  type="button"
                  disabled={downloadingDemo}
                  onClick={() => void handleDownloadDemoKit(demoPlan)}
                  className="py-3.5 px-5 rounded-full border border-slate-300 bg-white text-[#0A1628] text-sm font-bold hover:bg-slate-50 disabled:opacity-60 transition cursor-pointer"
                >
                  Download Kit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FINAL CTA */}
      <section className="pb-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-5xl mx-auto bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-12 md:p-14 text-center space-y-7 shadow-2xs">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            Partner With CTIS ({currency}) &bull; {demoDownloadCount.toLocaleString()}{" "}
            Demo Downloads
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
            Ready to Launch Your Hospitality Portal?
          </h2>

          <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
            Start a 1-week seeded demo, download the starter kit, or sign in to
            check your active subscription and multi-property rollout.
          </p>

          <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center pt-2">
            <button
              type="button"
              onClick={() => openDemoModal("STARTER")}
              className="bg-[#2563EB] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-blue-700 transition text-center cursor-pointer"
            >
              Launch 1-Week Demo
            </button>

            <button
              type="button"
              disabled={downloadingDemo}
              onClick={() => void handleDownloadDemoKit("STARTER")}
              className="bg-[#0A1628] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-slate-800 disabled:opacity-60 transition text-center cursor-pointer"
            >
              Download Demo ({demoDownloadCount.toLocaleString()})
            </button>

            <Link
              href="/client/hospitality"
              className="border border-slate-300 bg-white text-[#0A1628] px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-100 transition text-center"
            >
              Client Portal Login
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}