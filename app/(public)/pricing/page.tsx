"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedCanvasGraphic from "@/components/ProtectedCanvasGraphic";
import type { LicenseTierPrice } from "@/app/api/admin/pricing/route";

type CurrencyCode = "NGN" | "USD";
type ProductLine = "emr" | "hospitality";
type PlanCode = "starter" | "pro" | "enterprise";
type BillingCycle = "monthly" | "yearly";

interface HospitalityTier {
  code: "STARTER" | "GROWTH" | "ENTERPRISE";
  name: string;
  tagline: string;
  ngnPrice: string;
  usdPrice: string;
  limits: string;
  highlights: string[];
  featured?: boolean;
}

const VAT_RATE = 0.075;

const DEFAULT_ADMIN_TIERS: Record<PlanCode, LicenseTierPrice> = {
  starter: {
    id: "starter",
    name: "Starter",
    monthlyNgn: 25000,
    monthlyUsd: 5,
    yearlyDiscountPercent: 20,
    description: "For small clinics. Maximum of 3 computers only.",
  },
  pro: {
    id: "pro",
    name: "Pro",
    monthlyNgn: 45000,
    monthlyUsd: 10,
    yearlyDiscountPercent: 20,
    description: "For growing hospitals. Maximum of 8 systems only.",
  },
  enterprise: {
    id: "enterprise",
    name: "Enterprise",
    monthlyNgn: 75000,
    monthlyUsd: 15,
    yearlyDiscountPercent: 20,
    description: "For large institutions. Unlimited systems.",
  },
};

const HOSPITALITY_TIERS: HospitalityTier[] = [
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

export default function PricingPage() {
  const [productLine, setProductLine] = useState<ProductLine>("emr");
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [plan, setPlan] = useState<PlanCode>("pro");
  const [quantity, setQuantity] = useState(1);
  const [pricingTiers, setPricingTiers] =
    useState<Record<PlanCode, LicenseTierPrice>>(DEFAULT_ADMIN_TIERS);

  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [orderInfo, setOrderInfo] = useState<{
    reference: string;
    message: string;
    updatedAt: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState("");

  useEffect(() => {
    setCurrency(detectLocalCurrency());
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const p = (params.get("product") || params.get("tab") || "").toLowerCase();
      const c = (params.get("currency") || "").toUpperCase();
      if (p === "hospitality") {
        setProductLine("hospitality");
      } else if (p === "emr") {
        setProductLine("emr");
      }
      if (c === "NGN" || c === "USD") {
        setCurrency(c);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadAdminPricing() {
      try {
        const res = await fetch("/api/admin/pricing", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !Array.isArray(data?.tiers)) return;

        setPricingTiers((prev) => {
          const next = { ...prev };
          for (const raw of data.tiers) {
            const key = String(raw?.id || "").toLowerCase() as PlanCode;
            if (key === "starter" || key === "pro" || key === "enterprise") {
              next[key] = {
                id: key,
                name: String(raw.name || prev[key].name),
                monthlyNgn: Math.max(0, Number(raw.monthlyNgn ?? prev[key].monthlyNgn)),
                monthlyUsd: Math.max(0, Number(raw.monthlyUsd ?? prev[key].monthlyUsd)),
                yearlyDiscountPercent: Math.min(
                  80,
                  Math.max(
                    0,
                    Number(raw.yearlyDiscountPercent ?? prev[key].yearlyDiscountPercent)
                  )
                ),
                description: String(raw.description || prev[key].description),
              };
            }
          }
          return next;
        });
      } catch {
        // Keep defaults if request fails
      }
    }

    loadAdminPricing();
    return () => {
      active = false;
    };
  }, []);

  const planMaxQuantity: Record<PlanCode, number> = {
    starter: 3,
    pro: 8,
    enterprise: 100,
  };

  const getBaseMonthlyPrice = (planId: PlanCode): number => {
    const tier = pricingTiers[planId];
    return currency === "NGN" ? tier.monthlyNgn : tier.monthlyUsd;
  };

  const getYearlyDiscountRate = (planId: PlanCode): number => {
    const pct = pricingTiers[planId]?.yearlyDiscountPercent ?? 20;
    return Math.min(0.8, Math.max(0, pct / 100));
  };

  const formatMoney = (amountInActiveCurrency: number): string => {
    if (currency === "NGN") {
      return `₦${Math.round(amountInActiveCurrency).toLocaleString("en-NG")}`;
    }
    return amountInActiveCurrency.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const roundMoney = (val: number): number =>
    currency === "NGN" ? Math.round(val) : Number(val.toFixed(2));

  const monthsCount = billingCycle === "yearly" ? 12 : 1;
  const activeDiscountRate = getYearlyDiscountRate(plan);
  const unitPrice = roundMoney(getBaseMonthlyPrice(plan));
  const grossAmount = roundMoney(unitPrice * quantity * monthsCount);
  const yearlyDiscountAmount =
    billingCycle === "yearly"
      ? roundMoney(grossAmount * activeDiscountRate)
      : 0;

  const afterYearlyAmount = roundMoney(grossAmount - yearlyDiscountAmount);

  let couponDiscountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === "percentage") {
      const rawDiscount =
        (afterYearlyAmount * Number(appliedCoupon.value || 0)) / 100;
      couponDiscountAmount = roundMoney(rawDiscount);
    } else if (appliedCoupon.type === "fixed") {
      const perSystem = roundMoney(Number(appliedCoupon.value || 0));
      const rawDiscount = perSystem * quantity * monthsCount;
      couponDiscountAmount = roundMoney(rawDiscount);
    }
  }

  const totalDiscountAmount = roundMoney(
    yearlyDiscountAmount + couponDiscountAmount
  );

  const subtotal = Math.max(
    0,
    roundMoney(afterYearlyAmount - couponDiscountAmount)
  );

  const vatAmount = roundMoney(subtotal * VAT_RATE);
  const totalAmount = roundMoney(subtotal + vatAmount);

  const maxQty = planMaxQuantity[plan];

  const increaseQty = () => setQuantity((prev) => Math.min(prev + 1, maxQty));
  const decreaseQty = () => setQuantity((prev) => Math.max(prev - 1, 1));

  const handlePlanChange = (newPlan: PlanCode) => {
    setPlan(newPlan);
    setQuantity((prev) => Math.min(prev, planMaxQuantity[newPlan]));
  };

  const handleSelectPlanAndScroll = (newPlan: PlanCode) => {
    handlePlanChange(newPlan);
    const el = document.getElementById("checkout");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  async function applyCoupon() {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    setCouponError("");
    setAppliedCoupon(null);

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          couponCode: code,
          amount: Number(unitPrice * quantity * monthsCount) || 0,
          currency,
          billingCycle,
        }),
      });

      const json = await res.json();

      if (!json.valid) {
        setCouponError(json.reason || "Invalid coupon code");
        return;
      }

      setAppliedCoupon(json.coupon);
    } catch (err) {
      console.error("Coupon error:", err);
      setCouponError("Unable to validate coupon at the moment.");
    }
  }

  async function handleContinueOrderPaystack() {
    if (submitting) return;
    setErrorMessage(null);

    const cleanCompany = companyName.trim();
    const cleanEmail = email.trim();

    if (!cleanCompany || !cleanEmail) {
      setErrorMessage(
        "Please enter both Company / Hospital Name and Email Address."
      );
      return;
    }

    setSubmitting(true);
    const nowTime = new Date().toLocaleTimeString();

    try {
      const res = await fetch("/api/payments/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: totalAmount,
          currency,
          email: cleanEmail,
          companyName: cleanCompany,
          plan,
          quantity,
          billingCycle,
          months: monthsCount,
          type: "NEW_LICENSE_PURCHASE",
          couponCode: appliedCoupon?.code || null,
          metadata: {
            productLine: "emr",
            companyName: cleanCompany,
            email: cleanEmail,
            plan,
            quantity,
            billingCycle,
            months: monthsCount,
            currency,
            grossAmount,
            yearlyDiscountAmount,
            couponDiscountAmount,
            discountAmount: totalDiscountAmount,
            vatAmount,
            totalAmount,
            couponCode: appliedCoupon?.code || null,
          },
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(
          data.error ||
            "Paystack checkout could not be opened. Check PAYSTACK_SECRET_KEY in .env.local."
        );
        return;
      }

      const authUrl = data.authorization_url || data.authorizationUrl;
      if (data.reference) {
        sessionStorage.setItem("last_paystack_reference", String(data.reference));
      }

      if (authUrl) {
        setOrderInfo({
          reference: String(data.reference || `CTIS-${Date.now()}`),
          message: `Redirecting to Paystack for ${formatMoney(totalAmount)} (${currency}, ${billingCycle})...`,
          updatedAt: nowTime,
        });
        window.location.href = String(authUrl);
        return;
      }

      setErrorMessage("Paystack response did not include an authorization_url.");
    } catch {
      setErrorMessage("Network error reaching /api/payments/create-checkout.");
    } finally {
      setSubmitting(false);
    }
  }

  const plans: Array<{
    id: PlanCode;
    unitLabel: string;
    features: string[];
    highlight?: boolean;
  }> = [
    {
      id: "starter",
      unitLabel: "computer",
      features: [
        "Complete EMR Suite",
        "All modules included",
        "__RATE__ per computer / month",
        "Maximum of 3 computers total",
        "Cannot install on more than 3 systems",
      ],
    },
    {
      id: "pro",
      unitLabel: "system",
      features: [
        "Complete EMR Suite",
        "All modules included",
        "__RATE__ per system / month",
        "Maximum of 8 systems total",
        "Cannot install on more than 8 systems",
      ],
      highlight: true,
    },
    {
      id: "enterprise",
      unitLabel: "system",
      features: [
        "Complete EMR Suite",
        "All modules included",
        "__RATE__ per system / month",
        "Unlimited computers",
        "Install on as many systems as you need",
      ],
    },
  ];

  const selectedDiscountPct = pricingTiers[plan]?.yearlyDiscountPercent ?? 20;

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A1628]">
      {/* HERO */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-14 md:pt-24 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Licensing &bull; {productLine === "emr" ? "EMR" : "Hospitality"} &bull; {currency}
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0A1628]">
            {productLine === "emr" ? "EMR Pricing & " : "Hospitality Pricing & "}
            <span className="text-[#2563EB]">Licensing.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
            {productLine === "emr"
              ? `Clinical computer licenses with monthly or discounted yearly billing in ${currency}.`
              : `Multi-tenant property subscriptions, room/staff quotas, and license-key onboarding in ${currency}.`}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-full">
              <button
                type="button"
                onClick={() => setProductLine("emr")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  productLine === "emr"
                    ? "bg-[#0A1628] text-white"
                    : "text-slate-600 hover:text-[#0A1628]"
                }`}
              >
                EMR Licenses
              </button>
              <button
                type="button"
                onClick={() => setProductLine("hospitality")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  productLine === "hospitality"
                    ? "bg-[#2563EB] text-white"
                    : "text-slate-600 hover:text-[#0A1628]"
                }`}
              >
                Hospitality SaaS
              </button>
            </div>

            <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-full">
              <button
                type="button"
                onClick={() => setCurrency("NGN")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  currency === "NGN"
                    ? "bg-[#0A1628] text-white"
                    : "text-slate-600 hover:text-[#0A1628]"
                }`}
              >
                NGN (₦) Local
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  currency === "USD"
                    ? "bg-[#0A1628] text-white"
                    : "text-slate-600 hover:text-[#0A1628]"
                }`}
              >
                USD ($)
              </button>
            </div>

            {productLine === "emr" && (
              <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-full">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    billingCycle === "monthly"
                      ? "bg-[#2563EB] text-white"
                      : "text-slate-600 hover:text-[#0A1628]"
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("yearly")}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    billingCycle === "yearly"
                      ? "bg-[#2563EB] text-white"
                      : "text-slate-600 hover:text-[#0A1628]"
                  }`}
                >
                  Yearly (Save {selectedDiscountPct}%)
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            data-protected-media="true"
            onContextMenu={(e) => e.preventDefault()}
            className="relative h-[340px] sm:h-[400px] lg:h-[500px] w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs select-none"
          >
            <ProtectedCanvasGraphic
              src={productLine === "emr" ? "/hero-clinician.png" : "/service-hospitality.jpg"}
              alt={productLine === "emr" ? "CentralCore EMR Pricing" : "CentralCore Hospitality Pricing"}
              title={productLine === "emr" ? "EMR Pricing & Licensing" : "Hospitality SaaS Pricing"}
              icon={productLine === "emr" ? "🏥" : "🏨"}
            />

            <div
              aria-hidden="true"
              onContextMenu={(e) => e.preventDefault()}
              className="absolute inset-0 z-10 bg-transparent"
            />
          </div>
        </div>
      </section>

      {productLine === "hospitality" ? (
        <section
          id="hospitality-pricing"
          className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200/80 w-full"
        >
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                Hospitality Subscriptions &bull; License-Key Provisioned
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
                Hotel &amp; Resort Plans
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Hospitality plans are billed separately from EMR computer licenses and activated via license keys in your client portal.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
              {HOSPITALITY_TIERS.map((tier) => (
                <div
                  key={tier.code}
                  className={`rounded-3xl p-7 border flex flex-col justify-between gap-6 ${
                    tier.featured
                      ? "bg-white border-[#2563EB] ring-1 ring-[#2563EB]/20 shadow-lg"
                      : "bg-white border-slate-200 shadow-2xs"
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
                    <Link
                      href={`/auth/client/login?vertical=hospitality&mode=activate&plan=${tier.code}`}
                      className={`w-full py-3.5 px-5 rounded-full text-center text-sm font-bold block transition ${
                        tier.featured
                          ? "bg-[#2563EB] text-white hover:bg-blue-700"
                          : "bg-[#0A1628] text-white hover:bg-slate-800"
                      }`}
                    >
                      Activate {tier.code} Key
                    </Link>
                    <Link
                      href="/contact"
                      className="w-full py-2.5 px-5 rounded-full text-center text-xs font-bold border border-slate-300 text-[#0A1628] hover:bg-slate-50 block transition"
                    >
                      Request Invoice / Quote
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <>
          {/* EMR PRICING CARDS */}
          <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200/80 w-full">
            <div className="max-w-7xl mx-auto space-y-12">
              <div className="text-center max-w-3xl mx-auto space-y-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                  {billingCycle === "yearly"
                    ? `Yearly EMR Plans (${selectedDiscountPct}% Off)`
                    : "Monthly EMR Plans"}
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
                  Choose Your EMR License
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {plans.map((p) => {
                  const tierData = pricingTiers[p.id];
                  const basePlanPrice = roundMoney(getBaseMonthlyPrice(p.id));
                  const tierDiscountRate = getYearlyDiscountRate(p.id);
                  const displayedRate =
                    billingCycle === "yearly"
                      ? roundMoney(basePlanPrice * (1 - tierDiscountRate))
                      : basePlanPrice;
                  const formattedPrice = formatMoney(displayedRate);
                  const isSelected = plan === p.id;

                  return (
                    <div
                      key={p.id}
                      className={`p-8 sm:p-10 rounded-2xl border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                        p.highlight || isSelected
                          ? "bg-white border-[#2563EB] shadow-lg ring-1 ring-[#2563EB]/20"
                          : "bg-white border-slate-200 shadow-2xs"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <h3 className="text-2xl sm:text-3xl font-bold text-[#0A1628]">
                            {tierData.name}
                          </h3>
                          {p.highlight && (
                            <span className="text-[11px] font-bold uppercase px-3 py-1 rounded-full bg-[#2563EB] text-white">
                              Most Popular
                            </span>
                          )}
                        </div>

                        <div className="mt-4 mb-1">
                          <span className="text-4xl sm:text-5xl font-extrabold text-[#0A1628]">
                            {formattedPrice}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-500 mb-1">
                          per {p.unitLabel} / month
                        </p>
                        {billingCycle === "yearly" && (
                          <p className="text-xs font-semibold text-emerald-700 mb-3">
                            <span className="line-through text-slate-400 mr-1.5">
                              {formatMoney(basePlanPrice)}/mo
                            </span>
                            Save {tierData.yearlyDiscountPercent}% billed annually
                          </p>
                        )}

                        <p className="text-sm sm:text-base text-slate-600 mb-6">
                          {tierData.description}
                        </p>

                        <ul className="space-y-3 mb-8 text-sm text-slate-700">
                          {p.features.map((f, idx) => (
                            <li key={idx} className="flex items-start gap-2.5">
                              <span className="text-[#2563EB] font-bold">✓</span>
                              <span>{f.replace("__RATE__", formattedPrice)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectPlanAndScroll(p.id)}
                        className={`w-full block text-center py-3.5 rounded-full text-sm font-semibold transition cursor-pointer ${
                          p.highlight || isSelected
                            ? "bg-[#2563EB] text-white hover:bg-blue-700 shadow-xs"
                            : "bg-[#0A1628] text-white hover:bg-slate-800"
                        }`}
                      >
                        {isSelected ? "Selected — Configure Below" : "Buy Now"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* INTEGRATED EMR LICENSE CHECKOUT */}
          <section
            id="checkout"
            className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200/80 w-full"
          >
            <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xs border border-slate-200 overflow-hidden">
              <div className="p-8 md:p-10 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-6 bg-slate-50/60">
                <div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
                    <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                    Instant Checkout &bull; {currency}
                  </div>
                  <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-3">
                    Complete Your{" "}
                    <span className="text-[#2563EB]">EMR License Order.</span>
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-slate-600">
                    {billingCycle === "yearly"
                      ? `Yearly subscription (${selectedDiscountPct}% off)`
                      : "Monthly subscription"}{" "}
                    &bull; Billed per computer/system &bull; Auto local currency (
                    {currency})
                  </p>
                </div>
              </div>

              <div className="p-6 sm:p-8 md:p-12 space-y-10">
                {/* Billing Cycle Toggle */}
                <div className="space-y-3">
                  <label className="block text-lg font-bold text-[#0A1628]">
                    Billing Cycle
                  </label>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setBillingCycle("monthly")}
                      className={`p-4 rounded-2xl border-2 text-left transition ${
                        billingCycle === "monthly"
                          ? "border-[#2563EB] bg-blue-50/40 shadow-2xs"
                          : "border-slate-200 bg-white hover:border-blue-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#0A1628]">Pay Monthly</span>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          Billed monthly
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 m-0">
                        Flexible month-to-month billing per system.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBillingCycle("yearly")}
                      className={`p-4 rounded-2xl border-2 text-left transition ${
                        billingCycle === "yearly"
                          ? "border-[#2563EB] bg-blue-50/40 shadow-2xs"
                          : "border-slate-200 bg-white hover:border-blue-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#0A1628]">Pay Yearly</span>
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Save {selectedDiscountPct}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1.5 m-0">
                        12 months billed once with a {selectedDiscountPct}% annual
                        discount.
                      </p>
                    </button>
                  </div>
                </div>

                {/* Plan Selection */}
                <div className="space-y-4">
                  <label className="block text-lg font-bold text-[#0A1628]">
                    Selected Plan
                  </label>

                  <div className="grid md:grid-cols-3 gap-5">
                    {(["starter", "pro", "enterprise"] as PlanCode[]).map((code) => {
                      const tier = pricingTiers[code];
                      const icon = code === "starter" ? "🚀" : code === "pro" ? "💼" : "🏥";
                      const capLabel =
                        code === "starter"
                          ? "Max 3 computers"
                          : code === "pro"
                          ? "Max 8 systems"
                          : "Unlimited systems";
                      const capNote =
                        code === "starter"
                          ? "Cannot install on more than 3 systems"
                          : code === "pro"
                          ? "Cannot install on more than 8 systems"
                          : "Install on as many computers as needed";

                      return (
                        <div
                          key={code}
                          onClick={() => handlePlanChange(code)}
                          className={`relative cursor-pointer p-5 rounded-2xl border-2 transition ${
                            plan === code
                              ? "border-[#2563EB] bg-blue-50/40 shadow-2xs"
                              : "border-slate-200 bg-white hover:border-blue-300"
                          }`}
                        >
                          {code === "pro" && (
                            <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#2563EB] text-white text-[11px] font-bold px-3 py-0.5 rounded-full">
                              MOST POPULAR
                            </span>
                          )}
                          <div className="flex items-center gap-2.5 mt-1">
                            <span className="text-2xl">{icon}</span>
                            <h3 className="text-lg font-bold text-[#0A1628]">
                              {tier.name}
                            </h3>
                          </div>
                          <p className="text-[#2563EB] font-extrabold mt-2">
                            {formatMoney(
                              billingCycle === "yearly"
                                ? roundMoney(
                                    getBaseMonthlyPrice(code) *
                                      (1 - getYearlyDiscountRate(code))
                                  )
                                : getBaseMonthlyPrice(code)
                            )}{" "}
                            / system / month
                          </p>
                          <span className="inline-block mt-2 bg-slate-100 text-[#0A1628] text-xs font-bold px-3 py-1 rounded-full">
                            {capLabel}
                          </span>
                          <p className="text-xs text-slate-600 mt-2.5">
                            {capNote}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Quantity Selector */}
                <div className="space-y-3">
                  <label className="block text-lg font-bold text-[#0A1628]">
                    Number of Computers / Systems
                  </label>

                  <div className="flex items-center gap-5">
                    <button
                      type="button"
                      onClick={decreaseQty}
                      disabled={quantity <= 1}
                      className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-[#0A1628] disabled:opacity-40 text-2xl font-bold"
                    >
                      &ndash;
                    </button>

                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (val >= 1 && val <= maxQty) setQuantity(val);
                      }}
                      className="w-24 text-center text-2xl font-bold border border-slate-300 bg-white text-[#0A1628] rounded-xl py-2.5"
                      min="1"
                      max={maxQty}
                    />

                    <button
                      type="button"
                      onClick={increaseQty}
                      disabled={quantity >= maxQty}
                      className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-[#0A1628] disabled:opacity-40 text-2xl font-bold"
                    >
                      +
                    </button>
                  </div>

                  <p className="text-sm text-slate-600">
                    {plan === "enterprise"
                      ? "You can buy as many systems as you need"
                      : `Maximum of ${maxQty} systems for this plan`}
                  </p>
                </div>

                {/* Coupon */}
                <div className="space-y-3">
                  <label className="block text-lg font-bold text-[#0A1628]">
                    Coupon Code (optional)
                  </label>

                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Enter coupon code"
                      className="flex-1 p-3.5 text-base border border-slate-300 bg-white text-[#0A1628] rounded-xl"
                    />

                    <button
                      type="button"
                      onClick={applyCoupon}
                      className="px-6 py-3 rounded-full bg-[#2563EB] text-white font-semibold hover:bg-blue-700 transition"
                    >
                      Apply
                    </button>
                  </div>

                  {appliedCoupon && (
                    <p className="text-sm text-[#2563EB] font-medium">
                      Applied <strong>{appliedCoupon.code}</strong> &mdash;{" "}
                      {appliedCoupon.type === "percentage"
                        ? `${appliedCoupon.value}% off`
                        : `${formatMoney(Number(appliedCoupon.value || 0))} off × ${quantity}`}
                    </p>
                  )}

                  {couponError && (
                    <p className="text-sm text-red-600">{couponError}</p>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex justify-between text-base sm:text-lg text-slate-700">
                    <span>
                      {billingCycle === "yearly"
                        ? `12-Month Standard Fee (${quantity} × ${formatMoney(
                            unitPrice
                          )} × 12)`
                        : `Monthly Fee (${quantity} × ${formatMoney(unitPrice)})`}
                    </span>
                    <span className="font-semibold text-[#0A1628]">
                      {formatMoney(grossAmount)}
                    </span>
                  </div>

                  {yearlyDiscountAmount > 0 && (
                    <div className="flex justify-between text-base sm:text-lg text-emerald-700 font-medium">
                      <span>Yearly Discount ({selectedDiscountPct}% off)</span>
                      <span>-{formatMoney(yearlyDiscountAmount)}</span>
                    </div>
                  )}

                  {couponDiscountAmount > 0 && (
                    <div className="flex justify-between text-base sm:text-lg text-emerald-700">
                      <span>Coupon Discount</span>
                      <span>-{formatMoney(couponDiscountAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-base sm:text-lg text-slate-700">
                    <span>VAT (7.5%)</span>
                    <span className="font-semibold text-[#0A1628]">
                      {formatMoney(vatAmount)}
                    </span>
                  </div>

                  <hr className="border-slate-200 my-3" />

                  <div className="flex justify-between text-xl sm:text-2xl font-extrabold text-[#0A1628]">
                    <span>
                      {billingCycle === "yearly"
                        ? "Total (12 Months)"
                        : "Total (This Month)"}
                    </span>
                    <span className="text-[#2563EB]">{formatMoney(totalAmount)}</span>
                  </div>
                </div>

                {/* Company & Email */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="block text-base font-bold text-[#0A1628]">
                      Company / Hospital Name
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Enter company or hospital name"
                      className="w-full p-3.5 text-base border border-slate-300 bg-white text-[#0A1628] rounded-xl"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-base font-bold text-[#0A1628]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full p-3.5 text-base border border-slate-300 bg-white text-[#0A1628] rounded-xl"
                    />
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-4 rounded-xl text-sm font-medium bg-red-50 text-red-700 border border-red-200">
                    {errorMessage}
                  </div>
                )}

                {orderInfo && (
                  <div className="p-4 rounded-xl bg-blue-50 text-[#0A1628] border border-blue-200 space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                      <span>Order Reference: {orderInfo.reference}</span>
                      <span>Updated {orderInfo.updatedAt}</span>
                    </div>
                    <p className="text-sm font-medium m-0">{orderInfo.message}</p>
                  </div>
                )}

                {/* Paystack Checkout Button */}
                <button
                  type="button"
                  onClick={handleContinueOrderPaystack}
                  disabled={submitting || !email.trim() || !companyName.trim()}
                  className={`w-full py-4 text-lg font-bold rounded-full transition ${
                    submitting || !email.trim() || !companyName.trim()
                      ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                      : "bg-[#0A1628] text-white hover:bg-slate-800 shadow-sm"
                  }`}
                >
                  {submitting
                    ? "Opening Paystack..."
                    : `Continue Order (${formatMoney(totalAmount)})`}
                </button>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}