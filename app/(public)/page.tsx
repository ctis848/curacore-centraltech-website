"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import Image from "next/image";
import EnhancedTestimonials from "@/components/EnhancedTestimonials";
import EMRCarousel from "@/components/EMRCarousel";

type CurrencyCode = "NGN" | "USD";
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

export default function HomePage() {
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");

  useEffect(() => {
    setCurrency(detectLocalCurrency());
  }, []);

  const formatRate = (usd: number) =>
    currency === "NGN"
      ? `₦${Math.round(usd * NGN_PER_USD).toLocaleString("en-NG")}`
      : `$${usd}`;

  const features = [
    {
      title: "Smart Patient Records",
      desc: "Access AI-enhanced patient histories with instant visibility into vitals, diagnostics, and treatment timelines.",
      icon: "🩺",
      tag: "Clinical EMR",
    },
    {
      title: "Integrated Pharmacy",
      desc: "A synchronized pharmacy engine that automates prescriptions, stock intelligence, and medication safety workflows.",
      icon: "💊",
      tag: "Pharmacy",
    },
    {
      title: "Laboratory Automation",
      desc: "Accelerated diagnostics with automated lab workflows and real-time result delivery into patient charts.",
      icon: "🧪",
      tag: "LIS Lab",
    },
    {
      title: "Hospital Surveillance",
      desc: "Unified CCTV monitoring embedded directly into your hospital dashboard for proactive operational oversight.",
      icon: "📹",
      tag: "Surveillance",
    },
    {
      title: "Nurse Call System",
      desc: "An intelligent nurse-call network enabling faster patient response and optimized ward coordination.",
      icon: "🔔",
      tag: "Nurse Call",
    },
    {
      title: "Digital Signage",
      desc: "Dynamic hospital-wide displays for patient queues, announcements, and real-time service updates.",
      icon: "🖥️",
      tag: "Digital Signage",
    },
  ];

  return (
    <>
      <Navbar />

      <div className="min-h-screen flex flex-col bg-white text-[#0A1628]">
        {/* HERO */}
        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-14 md:pt-24 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              Healthcare, Connected &bull; {currency}
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0A1628]">
              The Future of{" "}
              <span className="text-[#2563EB]">Hospital Intelligence.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              CentralCore EMR — a next-generation clinical ecosystem engineered to
              elevate patient care, streamline operations, and power the modern
              digital hospital.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-nowrap items-stretch sm:items-center gap-3 pt-1">
              <Link
                href={`/pricing?currency=${currency}#checkout`}
                className="bg-[#0A1628] text-white px-5 py-3.5 rounded-full text-xs sm:text-sm font-semibold shadow-xs hover:bg-slate-800 transition text-center whitespace-nowrap"
              >
                Buy License ({formatRate(5)}/mo+)
              </Link>

              <Link
                href="/products"
                className="border border-slate-300 bg-white text-[#0A1628] px-5 py-3.5 rounded-full text-xs sm:text-sm font-semibold hover:bg-slate-50 transition text-center whitespace-nowrap"
              >
                Discover the Technology
              </Link>

              <Link
                href="/download"
                className="bg-[#2563EB] text-white px-5 py-3.5 rounded-full text-xs sm:text-sm font-semibold shadow-xs hover:bg-blue-700 transition text-center whitespace-nowrap"
              >
                Experience the EMR App
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-[300px] sm:h-[360px] lg:h-[500px] w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs">
              <Image
                src="/hero-clinician.png"
                alt="Clinician reviewing patient care on CentralCore EMR"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-top"
              />
            </div>
          </div>
        </section>

        {/* FEATURES PREVIEW */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-y border-slate-200/80">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                Core Capabilities
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
                Why Hospitals Choose CentralCore EMR
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {features.map((f, i) => (
                <div
                  key={i}
                  className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs hover:border-blue-300 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <span className="text-3xl sm:text-4xl">{f.icon}</span>
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                        {f.tag}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                      {f.title}
                    </h3>
                    <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                      {f.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* EMR CAROUSEL SECTION */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto space-y-4 mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                Interactive Showcase
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
                CentralCore EMR — Live Preview
              </h2>
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                An immersive showcase of CentralCore EMR — revealing clinical
                workflows, real-time dashboards, and a connected patient-care
                ecosystem engineered for modern hospitals.
              </p>
            </div>

            <EMRCarousel />

            <div className="text-center mt-10 sm:mt-12">
              <Link
                href="/products"
                className="inline-block px-8 py-3.5 bg-[#0A1628] text-white rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-slate-800 transition"
              >
                Explore Full EMR Features
              </Link>
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200/80">
          <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 md:p-14 text-center space-y-7 shadow-2xs">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Ready to Deploy ({currency})
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight text-[#0A1628]">
              Transform Your Hospital Into a Smart Healthcare Institution
            </h2>

            <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
              CentralCore EMR empowers your team with intelligent automation,
              real-time insights, and a seamless digital workflow designed for
              excellence in patient care.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
              <Link
                href={`/pricing?currency=${currency}#checkout`}
                className="bg-[#2563EB] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-blue-700 transition text-center"
              >
                Begin Your Digital Transformation
              </Link>

              <Link
                href="/download"
                className="bg-[#0A1628] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-slate-800 transition text-center"
              >
                Get the EMR App
              </Link>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto">
            <div className="text-center max-w-3xl mx-auto space-y-4 mb-10 sm:mb-12">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                Customer Proof
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
                Trusted by Forward-Thinking Hospitals
              </h2>
              <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                Discover how CentralCore EMR is transforming clinical efficiency,
                elevating patient outcomes, and redefining digital healthcare
                across leading medical institutions.
              </p>
            </div>

            <EnhancedTestimonials />
          </div>
        </section>
      </div>
    </>
  );
}