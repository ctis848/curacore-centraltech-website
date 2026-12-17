"use client";

import Link from "next/link";
import Navbar from "@/components/Navbar";

const releases = [
  {
    version: "v1.4.2",
    date: "December 2026",
    badge: "Latest Release",
    summary:
      "Portal reliability, unified pricing checkout, and navigation polish.",
    notes: [
      "Added clean session guard on Client Portal and fixed Admin logout cookie clearing.",
      "Added Documentation, Support, Roadmap, and Release Notes pages with unified navigation.",
      "Enhanced pricing checkout flow with yearly savings and multi-currency support.",
    ],
  },
  {
    version: "v1.4.0",
    date: "November 2026",
    badge: "Platform Update",
    summary:
      "Expanded clinical modules, licensing controls, and admin monitoring.",
    notes: [
      "Refined sidebar category auto-closing across Client and Admin consoles.",
      "Added live traffic monitoring strip and license renewal workflows.",
    ],
  },
];

export default function ReleaseNotesPage() {
  return (
    <>
      <Navbar />

      <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628] pt-16">
        <section className="bg-white border-b border-slate-200 py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto text-center space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              Changelog &amp; Updates
            </div>
            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0A1628] m-0">
              Release <span className="text-[#2563EB]">Notes</span>
            </h1>
            <p className="text-sm sm:text-xl text-slate-600 max-w-3xl mx-auto m-0">
              Track new features, security improvements, and stability updates
              across CentralCore.
            </p>
          </div>
        </section>

        <section className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 flex-1">
          <div className="max-w-4xl mx-auto space-y-8">
            {releases.map((rel) => (
              <article
                key={rel.version}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-extrabold text-[#0A1628] m-0">
                      {rel.version}
                    </h2>
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
                      {rel.badge}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    {rel.date}
                  </span>
                </div>

                <p className="text-sm sm:text-base font-semibold text-slate-700 m-0">
                  {rel.summary}
                </p>

                <ul className="space-y-2 text-sm text-slate-600 pl-5 m-0">
                  {rel.notes.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}

            <div className="text-center pt-2">
              <Link
                href="/features#resources"
                className="inline-block bg-[#0A1628] hover:bg-[#2563EB] text-white px-7 py-3.5 rounded-full text-sm font-bold transition"
              >
                Back to Features &amp; Resources
              </Link>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}