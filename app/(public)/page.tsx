"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Link from "next/link";
import EnhancedTestimonials from "@/components/EnhancedTestimonials";
import EMRCarousel from "@/components/EMRCarousel";
import ProtectedCanvasGraphic from "@/components/ProtectedCanvasGraphic";

type CurrencyCode = "NGN" | "USD";
const NGN_PER_USD = 1600;
const ROTATION_INTERVAL_MS = 30_000; // 30 seconds
const FALLBACK_IMAGE = "/hero-clinician.png";

type ProductSlide = {
  id: string;
  category: string;
  tag: string;
  headlinePrefix: string;
  headlineAccent: string;
  description: string;
  icon: string;
  image: string;
  imageAlt: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
};

const PRODUCT_SLIDES: ProductSlide[] = [
  {
    id: "centralcore-emr",
    category: "Healthcare Software",
    tag: "CentralCore EMR",
    headlinePrefix: "The Future of",
    headlineAccent: "Hospital Intelligence.",
    description:
      "CentralCore EMR — a next-generation clinical ecosystem engineered to elevate patient care, streamline operations, and power the modern digital hospital.",
    icon: "🏥",
    image: "/hero-clinician.png",
    imageAlt: "Clinician reviewing patient care on CentralCore EMR",
    primaryCtaLabel: "Buy EMR License",
    primaryCtaHref: "/pricing#checkout",
    secondaryCtaLabel: "Explore EMR App",
    secondaryCtaHref: "/download",
  },
  {
    id: "clinical-care-services",
    category: "Clinical EMR Services",
    tag: "Hospital Workflows & Care",
    headlinePrefix: "Connected",
    headlineAccent: "Clinical & Ward Operations.",
    description:
      "Coordinate doctors, nurses, inpatient wards, diagnostics, and patient records on one unified platform built for modern medical teams.",
    icon: "🩺",
    image: "/service-emr.jpg",
    imageAlt: "Doctor and nurse collaborating on patient care in a hospital room",
    primaryCtaLabel: "Explore Services",
    primaryCtaHref: "/services",
    secondaryCtaLabel: "Request Demo",
    secondaryCtaHref: "/contact",
  },
  {
    id: "hotel-hospitality",
    category: "Hospitality Software",
    tag: "Hotel & CloudBeds PMS",
    headlinePrefix: "Smart",
    headlineAccent: "Hotel Hospitality Software.",
    description:
      "Modern hotel operations, automated guest check-ins, room management, and unified property workflows seamlessly integrated with CentralCore and CloudBeds.",
    icon: "🏨",
    image: "/service-hospitality.jpg",
    imageAlt: "Hotel reception desk assisting guests with check-in",
    primaryCtaLabel: "Explore Hospitality",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "Book a Demo",
    secondaryCtaHref: "/contact",
  },
  {
    id: "shop-pos",
    category: "Retail & Commerce",
    tag: "Customizable Shop POS",
    headlinePrefix: "Fast, Tailored",
    headlineAccent: "Shop POS Software.",
    description:
      "Point-of-sale software for shops, supermarkets, pharmacies, and outlets — featuring customizable workflows, inventory tracking, billing, and multi-store control.",
    icon: "🛒",
    image: "/point of sale terminal store.jpg",
    imageAlt: "Point of sale terminal in a retail store",
    primaryCtaLabel: "Explore POS Software",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "Request POS Setup",
    secondaryCtaHref: "/contact",
  },
  {
    id: "fiber-optic-networking",
    category: "Enterprise Infrastructure",
    tag: "Fiber-Optic Networking",
    headlinePrefix: "High-Speed",
    headlineAccent: "Fiber-Optic Networking.",
    description:
      "Reliable fiber-optic cabling, splicing, and high-bandwidth backbone links engineered for fast, low-latency connectivity across campuses, hotels, and hospitals.",
    icon: "🔌",
    image: "/fiber optic network cables.png",
    imageAlt: "Fiber optic network cables and splice enclosure",
    primaryCtaLabel: "View Infrastructure",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "Book Site Survey",
    secondaryCtaHref: "/contact",
  },
  {
    id: "cctv-networking",
    category: "Physical Security",
    tag: "CCTV Surveillance Systems",
    headlinePrefix: "24/7 Intelligent",
    headlineAccent: "CCTV Networking.",
    description:
      "IP and HD surveillance camera installations, structured cabling, and continuous monitoring designed to keep facilities, wards, and commercial spaces secure.",
    icon: "📹",
    image: "/security camera monitoring room.jpg",
    imageAlt: "Commercial dome security camera mounted outdoors",
    primaryCtaLabel: "Explore CCTV Solutions",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "Request Security Quote",
    secondaryCtaHref: "/contact",
  },
  {
    id: "server-it-networking",
    category: "Servers & Local Networking",
    tag: "Server & IT Support",
    headlinePrefix: "Rock-Solid",
    headlineAccent: "Server & Local Networking.",
    description:
      "Expert server deployment, configuration, ongoing maintenance, and local area networking (LAN) handled by experienced IT engineers to keep your systems online.",
    icon: "🖥️",
    image: "/it support engineer.jpg",
    imageAlt: "IT support engineer cabling a network rack and switch",
    primaryCtaLabel: "Explore IT Solutions",
    primaryCtaHref: "/services",
    secondaryCtaLabel: "Contact IT Engineers",
    secondaryCtaHref: "/contact",
  },
  {
    id: "cybersecurity-services",
    category: "Information Security",
    tag: "Cybersecurity Services",
    headlinePrefix: "Bank-Grade",
    headlineAccent: "Cybersecurity Protection.",
    description:
      "Proactive network protection, access safeguards, and data security practices that help protect sensitive records and critical business systems from cyber threats.",
    icon: "🛡️",
    image: "/service-security.jpg",
    imageAlt: "Laptop displaying security lock shield and protected status",
    primaryCtaLabel: "Security & Compliance",
    primaryCtaHref: "/security",
    secondaryCtaLabel: "Protect Your Network",
    secondaryCtaHref: "/contact",
  },
  {
    id: "healthcare-technology",
    category: "Healthcare Technology",
    tag: "Healthcare Tech & Analytics",
    headlinePrefix: "Smart",
    headlineAccent: "Healthcare Technology & Insights.",
    description:
      "Monitor live clinical performance, operational activity, and digital dashboards so healthcare leaders can make informed decisions quickly and accurately.",
    icon: "📊",
    image: "/healthcare technology dashboard.png",
    imageAlt: "Healthcare technology dashboard on a tablet and screen",
    primaryCtaLabel: "Discover Technology",
    primaryCtaHref: "/products",
    secondaryCtaLabel: "Get Started",
    secondaryCtaHref: "/contact",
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

export default function HomePage() {
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setCurrency(detectLocalCurrency());
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % PRODUCT_SLIDES.length);
    }, ROTATION_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = PRODUCT_SLIDES[activeIndex] ?? PRODUCT_SLIDES[0];
  const encodedImageSrc = encodeURI(currentSlide.image || FALLBACK_IMAGE);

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
        {/* HERO WITH SYNCHRONIZED 30-SECOND PRODUCT & SOLUTION ADVERT */}
        <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-14 md:pt-24 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex flex-wrap items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              <span>
                {currentSlide.category} &bull; {currency}
              </span>
              <span className="text-slate-400">|</span>
              <span>
                {currentSlide.icon} {currentSlide.tag}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0A1628]">
              {currentSlide.headlinePrefix}{" "}
              <span className="text-[#2563EB]">
                {currentSlide.headlineAccent}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
              {currentSlide.description}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-nowrap items-stretch sm:items-center gap-3 pt-1">
              <Link
                href={
                  currentSlide.id === "centralcore-emr"
                    ? `/pricing?currency=${currency}#checkout`
                    : currentSlide.primaryCtaHref
                }
                className="bg-[#0A1628] text-white px-5 py-3.5 rounded-full text-xs sm:text-sm font-semibold shadow-xs hover:bg-slate-800 transition text-center whitespace-nowrap"
              >
                {currentSlide.id === "centralcore-emr"
                  ? `Buy License (${formatRate(5)}/mo+)`
                  : currentSlide.primaryCtaLabel}
              </Link>

              <Link
                href="/products"
                className="border border-slate-300 bg-white text-[#0A1628] px-5 py-3.5 rounded-full text-xs sm:text-sm font-semibold hover:bg-slate-50 transition text-center whitespace-nowrap"
              >
                All Products
              </Link>

              <Link
                href={currentSlide.secondaryCtaHref}
                className="bg-[#2563EB] text-white px-5 py-3.5 rounded-full text-xs sm:text-sm font-semibold shadow-xs hover:bg-blue-700 transition text-center whitespace-nowrap"
              >
                {currentSlide.secondaryCtaLabel}
              </Link>
            </div>
          </div>

          {/* RIGHT-HAND PROTECTED CANVAS IMAGE (SWITCHES EVERY 30 SECONDS WITH HERO CONTENT) */}
          <div className="lg:col-span-6 space-y-3">
            <div
              data-protected-media="true"
              onContextMenu={(e) => e.preventDefault()}
              className="relative h-[340px] sm:h-[400px] lg:h-[500px] w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs select-none"
            >
              <ProtectedCanvasGraphic
                key={currentSlide.id}
                src={encodedImageSrc}
                alt={currentSlide.imageAlt}
                title={currentSlide.tag}
                icon={currentSlide.icon}
                fallbackSrc={FALLBACK_IMAGE}
                watermarkOpacity={0.18}
              />

              {/* Transparent Anti-Copy Shield */}
              <div
                aria-hidden="true"
                onContextMenu={(e) => e.preventDefault()}
                className="absolute inset-0 z-10 bg-transparent"
              />

              {/* Subtle Brand Watermark */}
              <div
                aria-hidden="true"
                className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-[#0A1628]/55 backdrop-blur-xs border border-white/15 text-[10px] font-bold uppercase tracking-widest text-white/85 pointer-events-none"
              >
                &copy; CentralCore
              </div>

              <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#0A1628]/80 via-[#0A1628]/20 to-transparent pointer-events-none" />

              <div className="absolute inset-x-0 bottom-0 z-20 p-5 sm:p-6 text-white flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/25 text-xs font-bold uppercase tracking-wider">
                  <span>{currentSlide.icon}</span>
                  <span>
                    {activeIndex + 1} / {PRODUCT_SLIDES.length} &bull;{" "}
                    {currentSlide.tag} &bull; 30s
                  </span>
                </span>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (prev) =>
                          (prev - 1 + PRODUCT_SLIDES.length) %
                          PRODUCT_SLIDES.length
                      )
                    }
                    aria-label="Previous product slide"
                    className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition cursor-pointer"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveIndex(
                        (prev) => (prev + 1) % PRODUCT_SLIDES.length
                      )
                    }
                    aria-label="Next product slide"
                    className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>

            {/* Slide Selector Dots */}
            <div className="flex items-center justify-center gap-2 pt-1">
              {PRODUCT_SLIDES.map((slide, idx) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Show ${slide.tag}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === activeIndex
                      ? "w-7 bg-[#2563EB]"
                      : "w-2.5 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ALL PRODUCTS & SOLUTIONS SHOWCASE (SYNCHRONIZED WITH ACTIVE HERO SLIDE) */}
        <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200/80">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                Our Products &amp; Solutions (Auto-Switching Every 30s)
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628]">
                Software, Networking &amp; Enterprise IT
              </h2>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Click any product or solution card below to feature its hero
                headline, description, and image immediately, or let them rotate
                automatically every 30 seconds.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PRODUCT_SLIDES.map((item, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <div
                    key={item.id}
                    onClick={() => setActiveIndex(idx)}
                    className={`p-6 rounded-2xl border transition flex flex-col justify-between cursor-pointer ${
                      isCurrent
                        ? "bg-blue-50/40 border-[#2563EB] shadow-sm ring-1 ring-[#2563EB]/25"
                        : "bg-white border-slate-200 shadow-2xs hover:border-blue-300"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span className="text-3xl">{item.icon}</span>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB]">
                          {isCurrent ? "Active" : item.category}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#0A1628] mb-2">
                        {item.tag}
                      </h3>
                      <p className="text-slate-600 leading-relaxed text-xs sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="text-center">
              <Link
                href="/products"
                className="inline-block px-8 py-3.5 bg-[#0A1628] text-white rounded-full text-sm sm:text-base font-semibold shadow-xs hover:bg-slate-800 transition"
              >
                Explore Full Product &amp; IT Catalog
              </Link>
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
              Transform Your Organization With Smart Software &amp;
              Infrastructure
            </h2>

            <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed">
              From CentralCore EMR and Hotel Hospitality software to Shop POS,
              Fiber-Optic Networking, CCTV, Servers, and Cybersecurity — CTIS
              delivers end-to-end digital transformation.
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