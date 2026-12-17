"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";
import ProtectedCanvasGraphic from "@/components/ProtectedCanvasGraphic";

export default function DocumentationPage() {
  return (
    <>
      <Navbar />

      <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628] pt-16">
        {/* Hero with Protected EMR Screenshot Canvas */}
        <section className="relative h-[70vh] min-h-[460px] w-full border-b border-slate-200 overflow-hidden bg-[#0A1628]">
          <div
            data-protected-media="true"
            onContextMenu={(e) => e.preventDefault()}
            className="absolute inset-0 w-full h-full select-none"
          >
            <ProtectedCanvasGraphic
              src="/docs-hero.jpg"
              alt="CentralCore EMR user interface and documentation"
              title="CentralCore Documentation"
              icon="📘"
              watermarkOpacity={0.24}
            />

            {/* Transparent Anti-Copy Shield */}
            <div
              aria-hidden="true"
              onContextMenu={(e) => e.preventDefault()}
              className="absolute inset-0 z-10 bg-transparent"
            />
          </div>

          <div className="absolute inset-0 z-10 bg-[#0A1628]/75 pointer-events-none" />

          {/* Subtle Brand Watermark */}
          <div
            aria-hidden="true"
            className="absolute top-4 right-4 z-20 px-3 py-1 rounded-full bg-[#0A1628]/55 backdrop-blur-xs border border-white/15 text-[10px] font-bold uppercase tracking-widest text-white/85 pointer-events-none"
          >
            &copy; CentralCore
          </div>

          <div className="relative z-20 h-full max-w-7xl mx-auto flex flex-col justify-center items-center text-center text-white px-4 sm:px-6 space-y-4 pointer-events-none">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Knowledge Base
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight m-0">
              <span className="text-[#2563EB]">Documentation</span>
            </h1>

            <p className="text-base sm:text-xl text-slate-200 max-w-2xl m-0">
              User Guides, Manuals &amp; Training Resources
            </p>
          </div>
        </section>

        {/* Coming Soon */}
        <section className="py-16 sm:py-20 px-4 sm:px-6 flex-1">
          <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-2xs text-center space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
              Coming Soon
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] m-0">
              Documentation Coming Soon
            </h2>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl mx-auto m-0">
              Comprehensive guides for administrators, doctors, nurses,
              pharmacists, and lab technicians — including setup, daily workflows,
              troubleshooting, and advanced features.
            </p>

            <p className="text-xs sm:text-sm font-semibold text-slate-500 max-w-2xl mx-auto m-0">
              Video tutorials, PDF manuals, and searchable knowledge base launching
              soon.
            </p>

            <div className="flex flex-wrap gap-3.5 justify-center pt-2">
              <Link
                href="/features#resources"
                className="inline-block bg-white hover:bg-slate-50 text-[#0A1628] border border-slate-300 px-7 py-4 rounded-full text-sm font-bold transition"
              >
                Back to Features &amp; Resources
              </Link>
              <Link
                href="/support"
                className="inline-block bg-[#2563EB] hover:bg-blue-700 text-white px-8 py-4 rounded-full text-sm font-bold transition shadow-2xs"
              >
                Contact Support for Help Now
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}