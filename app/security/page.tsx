"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import ProtectedCanvasGraphic from "@/components/ProtectedCanvasGraphic";

const FALLBACK_IMAGE = "/hero-clinician.png";

export default function SecurityPage() {
  return (
    <>
      <Navbar />

      <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628] pt-16">
        {/* HERO SECTION */}
        <section className="relative h-[60vh] min-h-[400px] w-full border-b border-slate-200 overflow-hidden bg-[#0A1628]">
          <div
            data-protected-media="true"
            onContextMenu={(e) => e.preventDefault()}
            className="absolute inset-0 w-full h-full select-none"
          >
            <ProtectedCanvasGraphic
              src="/security-hero.jpg"
              alt="Secure lock protecting digital health records"
              title="Security & Compliance"
              icon="🛡️"
              fallbackSrc={FALLBACK_IMAGE}
            />
            <div
              aria-hidden="true"
              onContextMenu={(e) => e.preventDefault()}
              className="absolute inset-0 z-10 bg-transparent"
            />
          </div>

          <div className="absolute inset-0 z-10 bg-[#0A1628]/75 pointer-events-none" />

          <div
            aria-hidden="true"
            className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-[#0A1628]/55 backdrop-blur-xs border border-white/15 text-[10px] font-bold uppercase tracking-widest text-white/85 pointer-events-none"
          >
            &copy; CentralCore
          </div>

          <div className="relative z-20 h-full max-w-7xl mx-auto flex flex-col justify-center items-center text-center text-white px-4 sm:px-6 space-y-4 pointer-events-none">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Safeguards
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight m-0">
              Security &amp; <span className="text-[#2563EB]">Compliance</span>
            </h1>

            <p className="text-sm sm:text-xl text-slate-200 max-w-4xl m-0">
              Bank-level protection for your patient data
            </p>
          </div>
        </section>

        {/* CONTENT */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 flex-1">
          <div className="max-w-5xl mx-auto space-y-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              <div className="bg-white rounded-3xl shadow-2xs p-6 sm:p-8 border border-slate-200 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                  Data Protection
                </span>
                <h3 className="text-xl font-extrabold text-[#0A1628] m-0">
                  Encryption
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed m-0">
                  End-to-end AES-256 encryption for data at rest and in transit.
                </p>
              </div>

              <div className="bg-white rounded-3xl shadow-2xs p-6 sm:p-8 border border-slate-200 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                  Identity &amp; Audit
                </span>
                <h3 className="text-xl font-extrabold text-[#0A1628] m-0">
                  Access Controls
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed m-0">
                  Role-based permissions, multi-factor authentication, and audit
                  logs.
                </p>
              </div>

              <div className="bg-white rounded-3xl shadow-2xs p-6 sm:p-8 border border-slate-200 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                  Infrastructure
                </span>
                <h3 className="text-xl font-extrabold text-[#0A1628] m-0">
                  Data Centers
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed m-0">
                  Secure Nigerian hosting with regular backups and disaster
                  recovery.
                </p>
              </div>

              <div className="bg-white rounded-3xl shadow-2xs p-6 sm:p-8 border border-slate-200 space-y-3">
                <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                  Governance
                </span>
                <h3 className="text-xl font-extrabold text-[#0A1628] m-0">
                  Compliance
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed m-0">
                  HIPAA-inspired standards, regular security audits, and
                  penetration testing.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-2xs text-center space-y-6">
              <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto m-0">
                Your patient data is protected by industry-leading security
                measures.
              </p>
              <div>
                <Link
                  href="/contact"
                  className="inline-block bg-[#2563EB] hover:bg-blue-700 text-white px-8 py-4 rounded-full text-sm font-bold transition shadow-2xs"
                >
                  Contact Security Team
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
                  medical record management for clinics, hospitals, and
                  enterprise health networks.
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
                    <Link
                      href="/features"
                      className="hover:text-[#2563EB] transition"
                    >
                      Features
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/pricing"
                      className="hover:text-[#2563EB] transition"
                    >
                      Pricing
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/roadmap"
                      className="hover:text-[#2563EB] transition"
                    >
                      Roadmap
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/updates"
                      className="hover:text-[#2563EB] transition"
                    >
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
                    <Link
                      href="/contact"
                      className="hover:text-[#2563EB] transition"
                    >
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
                    <Link
                      href="/privacy"
                      className="hover:text-[#2563EB] transition"
                    >
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/terms"
                      className="hover:text-[#2563EB] transition"
                    >
                      Terms of Service
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/security"
                      className="hover:text-[#2563EB] transition"
                    >
                      Security
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="text-center text-slate-500 mt-14 border-t border-slate-200 pt-6 text-xs font-medium">
              &copy; {new Date().getFullYear()} CentralCore EMR — All rights
              reserved.
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}