"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function DownloadPage() {
  const [isWindows, setIsWindows] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const platform = window.navigator.platform.toLowerCase();
      if (platform.includes("win")) setIsWindows(true);
    }
  }, []);

  const handleDownload = () => {
    // Log analytics
    fetch("/api/download/log");

    // Redirect to success page
    setTimeout(() => {
      window.location.href = "/download/success";
    }, 800);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628]">
      <Navbar />

      <section className="flex-1 pt-24 pb-16 sm:pt-28 sm:pb-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="text-xs font-bold text-[#2563EB] hover:underline transition"
            >
              ← Back to Home
            </Link>

            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#0A1628] shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              Desktop Installer
            </span>
          </div>

          {/* Main Download Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-2xs text-center space-y-6">
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
                Download CentralCore{" "}
                <span className="text-[#2563EB]">EMR</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed m-0">
                Install the desktop application for secure, offline‑capable
                medical record management.
              </p>
            </div>

            {/* Windows-only Download Button */}
            <div className="pt-2 flex justify-center">
              <button
                type="button"
                onClick={handleDownload}
                className={`px-8 py-4 rounded-full font-bold transition text-sm shadow-2xs ${
                  isWindows
                    ? "bg-[#2563EB] hover:bg-blue-700 text-white"
                    : "bg-[#0A1628] hover:bg-slate-800 text-white"
                }`}
              >
                Download for Windows (.exe)
              </button>
            </div>

            {/* Version + Release Notes */}
            <div className="pt-4 border-t border-slate-200 text-left max-w-xl mx-auto bg-slate-50 border rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#0A1628] m-0">
                  Version 1.4.2
                </h3>
                <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                  Latest Release
                </span>
              </div>
              <ul className="text-slate-600 space-y-1.5 text-xs sm:text-sm list-disc ml-5 m-0">
                <li>Improved offline sync engine</li>
                <li>Faster patient search indexing</li>
                <li>Updated appointment scheduler UI</li>
                <li>Security patches + bug fixes</li>
              </ul>
            </div>

            {/* SHA-256 Checksum */}
            <div className="text-left max-w-xl mx-auto bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
                SHA‑256 Checksum
              </h3>
              <code className="block p-3 bg-white border border-slate-200 text-[#0A1628] rounded-xl text-xs break-all">
                9f2c1b7d8e4a0c1d3f8a9e7b2c4d5f6a9b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5
              </code>
              <p className="text-slate-500 text-xs m-0">
                Verify the integrity of your download for maximum security.
              </p>
            </div>

            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 pt-2 m-0">
              Secure • Encrypted • HIPAA‑ready • Offline‑capable
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}