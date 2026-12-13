"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";

export default function DemoPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200 pt-28 pb-16 sm:pt-32 sm:pb-24 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Hospitality Solutions
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Book a Demo for Your{" "}
            <span className="text-[#2563EB]">Hotel</span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed m-0">
            Discover how CentralCore + CloudBeds can transform your hotel
            operations, boost revenue, and elevate guest experiences.
          </p>
        </div>
      </section>

      {/* CloudBeds Partner Badge */}
      <section className="py-12 px-4 sm:px-6 text-center">
        <div className="max-w-4xl mx-auto space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
            Proud Technology Partner
          </p>

          <div className="inline-flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-2xs border border-slate-200">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
            <span className="text-sm font-extrabold text-[#0A1628]">
              CloudBeds Partner
            </span>
          </div>
        </div>
      </section>

      {/* Demo Form */}
      <section className="py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-2xs p-6 sm:p-10 border border-slate-200">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] text-center mb-8 m-0">
            Request a Personalized{" "}
            <span className="text-[#2563EB]">Demo</span>
          </h2>

          {!submitted ? (
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Hotel / Property Name
                </label>
                <input
                  required
                  type="text"
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Phone Number
                </label>
                <input
                  required
                  type="tel"
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="md:col-span-2 space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Message (Optional)
                </label>
                <textarea
                  rows={5}
                  className="w-full px-4 py-3 text-sm border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <div className="md:col-span-2 text-center pt-3">
                <button
                  type="submit"
                  className="bg-[#2563EB] hover:bg-blue-700 text-white px-10 py-3.5 rounded-full text-sm font-bold transition shadow-2xs"
                >
                  Submit Request
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-12 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-2">
              <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Request Received
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] pt-2 m-0">
                Thank You!
              </h3>
              <p className="text-sm text-slate-600 m-0">
                Your demo request has been received. Our team will contact you
                shortly.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto text-center space-y-12">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
              Key Advantages
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
              Why Hotels Choose{" "}
              <span className="text-[#2563EB]">CentralCore + CloudBeds</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 text-left">
            {[
              {
                badge: "Operations",
                title: "Faster Operations",
                desc: "Automate check‑ins, housekeeping, billing, and guest communication.",
              },
              {
                badge: "Revenue",
                title: "Higher Revenue",
                desc: "Smart pricing, occupancy forecasting, and channel optimization.",
              },
              {
                badge: "Channels",
                title: "Global Reach",
                desc: "Connect to 300+ booking channels with CloudBeds Channel Manager.",
              },
            ].map((b, i) => (
              <div
                key={i}
                className="bg-slate-50 rounded-3xl shadow-2xs p-6 sm:p-8 border border-slate-200 hover:border-slate-300 transition space-y-4"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-white text-[#2563EB] border border-slate-200 text-xs font-bold uppercase tracking-wider">
                  {b.badge}
                </span>
                <h3 className="text-2xl font-extrabold text-[#0A1628] m-0">
                  {b.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed m-0">
                  {b.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-20 px-4 sm:px-6 bg-slate-50 border-t border-slate-200">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-2xs text-center space-y-6">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Ready to Transform Your{" "}
            <span className="text-[#2563EB]">Hotel?</span>
          </h2>

          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto m-0">
            Experience the power of CentralCore + CloudBeds in a personalized
            demo session.
          </p>

          <div className="pt-2">
            <a
              href="https://www.cloudbeds.com/request-a-demo/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-[#0A1628] hover:bg-slate-800 text-white px-8 py-4 rounded-full text-sm font-bold transition shadow-2xs"
            >
              Request a Demo Now
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}