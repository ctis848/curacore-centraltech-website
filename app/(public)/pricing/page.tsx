"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

type CurrencyCode = "NGN" | "USD";
type PlanId = "starter" | "pro" | "enterprise";

const NGN_PER_USD = 1600;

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
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");

  useEffect(() => {
    setCurrency(detectLocalCurrency());
  }, []);

  const formatAmount = (usdAmount: number): string => {
    if (currency === "NGN") {
      const ngnAmount = Math.round(usdAmount * NGN_PER_USD);
      return `₦${ngnAmount.toLocaleString("en-NG")}`;
    }
    return `$${usdAmount}`;
  };

  const plans: Array<{
    id: PlanId;
    title: string;
    usdRate: number;
    unitLabel: string;
    maxSystemsLabel: string;
    desc: string;
    features: string[];
    highlight?: boolean;
  }> = [
    {
      id: "starter",
      title: "Starter",
      usdRate: 5,
      unitLabel: "computer",
      maxSystemsLabel: "3",
      desc: "For small clinics. Maximum of 3 computers only.",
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
      title: "Pro",
      usdRate: 10,
      unitLabel: "system",
      maxSystemsLabel: "8",
      desc: "For growing hospitals. Maximum of 8 systems only.",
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
      title: "Enterprise",
      usdRate: 15,
      unitLabel: "system",
      maxSystemsLabel: "unlimited",
      desc: "For large institutions. Unlimited systems.",
      features: [
        "Complete EMR Suite",
        "All modules included",
        "__RATE__ per system / month",
        "Unlimited computers",
        "Install on as many systems as you need",
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A1628]">
      {/* HERO */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-14 md:pt-24 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Licensing &bull; {currency}
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0A1628]">
            Pricing &amp;{" "}
            <span className="text-[#2563EB]">Licensing.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
            Simple monthly pricing charged per computer. Each plan has a clear
            system limit with automatic local currency ({currency}).
          </p>

          <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-full">
            <button
              type="button"
              onClick={() => setCurrency("NGN")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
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
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                currency === "USD"
                  ? "bg-[#0A1628] text-white"
                  : "text-slate-600 hover:text-[#0A1628]"
              }`}
            >
              USD ($)
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-[300px] sm:h-[360px] lg:h-[500px] w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs">
            <Image
              src="/hero-clinician.png"
              alt="CentralCore Pricing"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* PRICING CARDS */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200/80 w-full">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Monthly Plans
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
              Choose Your License
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((p) => {
              const formattedPrice = formatAmount(p.usdRate);

              return (
                <div
                  key={p.id}
                  className={`p-8 sm:p-10 rounded-2xl border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                    p.highlight
                      ? "bg-white border-[#2563EB] shadow-lg ring-1 ring-[#2563EB]/20"
                      : "bg-white border-slate-200 shadow-2xs"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="text-2xl sm:text-3xl font-bold text-[#0A1628]">
                        {p.title}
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
                    <p className="text-xs font-medium text-slate-500 mb-4">
                      per {p.unitLabel} / month
                    </p>

                    <p className="text-sm sm:text-base text-slate-600 mb-6">
                      {p.desc}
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

                  <Link
                    href={`/buy?plan=${p.id}&currency=${currency}`}
                    className={`block text-center py-3.5 rounded-full text-sm font-semibold transition ${
                      p.highlight
                        ? "bg-[#2563EB] text-white hover:bg-blue-700 shadow-xs"
                        : "bg-[#0A1628] text-white hover:bg-slate-800"
                    }`}
                  >
                    Buy Now
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}