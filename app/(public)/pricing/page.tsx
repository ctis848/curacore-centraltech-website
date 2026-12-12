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
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* HERO */}
      <section className="relative h-[60vh] w-full overflow-hidden">
        <Image
          src="/hospital-bg.jpg"
          alt="CentralCore Pricing"
          fill
          priority
          className="object-cover object-center scale-110 brightness-[0.85]"
        />

        <div className="absolute inset-0 bg-gradient-to-b from-teal-900/90 via-teal-900/70 to-teal-900/40 backdrop-blur-[3px]" />

        <div className="relative z-10 h-full flex flex-col justify-center items-center text-center text-white px-6">
          <h1 className="text-5xl md:text-6xl font-black mb-4 tracking-tight drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
            Pricing &amp; Licensing
          </h1>

          <p className="text-xl md:text-2xl font-light max-w-3xl opacity-95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]">
            Simple monthly pricing charged per computer. Each plan has a clear limit.
          </p>
        </div>
      </section>

      {/* PRICING CARDS */}
      <section className="py-24 px-6 md:px-10 max-w-7xl mx-auto space-y-12 w-full">
        <div className="flex flex-col items-center space-y-4 text-center">
          <h2 className="text-4xl md:text-5xl font-black text-teal-800 dark:text-teal-300">
            Choose Your License
          </h2>

          <div className="inline-flex items-center gap-2 bg-white dark:bg-gray-800 border border-teal-200 dark:border-gray-700 p-1.5 rounded-xl shadow-sm">
            <button
              type="button"
              onClick={() => setCurrency("NGN")}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition ${
                currency === "NGN"
                  ? "bg-teal-700 text-white"
                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              NGN (₦) Local
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`px-4 py-2 rounded-lg text-sm font-bold transition ${
                currency === "USD"
                  ? "bg-teal-700 text-white"
                  : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              USD ($)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {plans.map((p) => {
            const formattedPrice = formatAmount(p.usdRate);

            return (
              <div
                key={p.id}
                className={`p-10 rounded-2xl shadow-xl border transition-all duration-300 hover:-translate-y-1 ${
                  p.highlight
                    ? "bg-teal-700 text-white border-teal-800 shadow-teal-500/20 scale-[1.03]"
                    : "bg-white dark:bg-gray-800 dark:text-white border-teal-200 dark:border-gray-700"
                }`}
              >
                <h3 className="text-3xl font-bold mb-2">{p.title}</h3>

                <div className="mb-1">
                  <span className="text-5xl font-black">{formattedPrice}</span>
                </div>
                <p
                  className={`text-sm mb-4 ${
                    p.highlight
                      ? "text-teal-100"
                      : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  per {p.unitLabel} / month
                </p>

                <p className="mb-6 opacity-90">{p.desc}</p>

                <ul className="space-y-3 mb-8">
                  {p.features.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-green-500 text-xl mt-0.5">✔</span>
                      <span>{f.replace("__RATE__", formattedPrice)}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/buy?plan=${p.id}&currency=${currency}`}
                  className={`block text-center py-3 rounded-xl font-semibold transition ${
                    p.highlight
                      ? "bg-white text-teal-900 hover:bg-gray-100"
                      : "bg-teal-700 text-white hover:bg-teal-800"
                  }`}
                >
                  Buy Now
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}