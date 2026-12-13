"use client";

export default function HospitalityPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200 py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Hospitality Suite
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Hospitality Solutions Powered by{" "}
            <span className="text-[#2563EB]">CloudBeds</span>
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed m-0">
            Modern hotel operations, automated guest experiences, and unified
            property management — seamlessly integrated with CentralCore.
          </p>

          <div className="pt-2">
            <a
              href="https://www.cloudbeds.com/request-a-demo/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-[#2563EB] hover:bg-blue-700 text-white px-8 py-4 rounded-full text-sm font-bold transition shadow-2xs"
            >
              Book a Demo
            </a>
          </div>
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

      {/* CloudBeds Logo Strip */}
      <section className="py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 shadow-2xs text-center space-y-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
            Powered by Industry Leaders
          </h3>

          <div className="flex justify-center">
            <img
              src="/cloudbeds-logo.png"
              alt="CloudBeds Logo"
              className="h-14 sm:h-16 opacity-90 hover:opacity-100 transition object-contain"
            />
          </div>
        </div>
      </section>

      {/* Hospitality Features */}
      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-4xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
              Platform Capabilities
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
              Complete Hospitality Management{" "}
              <span className="text-[#2563EB]">Suite</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
              From reservations to revenue management, CloudBeds + CentralCore
              delivers a unified platform for hotels, resorts, guest houses, and
              serviced apartments.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                tag: "Operations",
                title: "Property Management System (PMS)",
                description:
                  "Front desk operations, room assignments, housekeeping, and guest profiles.",
              },
              {
                tag: "Bookings",
                title: "Reservations & Booking Engine",
                description:
                  "Real‑time availability, channel manager sync, and direct booking tools.",
              },
              {
                tag: "Analytics",
                title: "Revenue Management",
                description:
                  "Smart pricing, occupancy forecasting, and revenue optimization dashboards.",
              },
              {
                tag: "Guests",
                title: "Guest Experience Automation",
                description:
                  "Self‑check‑in, digital keys, automated messaging, and personalized journeys.",
              },
              {
                tag: "Finance",
                title: "Billing & Invoicing",
                description:
                  "Integrated billing for rooms, POS, services, and hospitality packages.",
              },
              {
                tag: "Sync",
                title: "CloudBeds Integration",
                description:
                  "Seamless data sync between CentralCore and CloudBeds for unified operations.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl shadow-2xs p-6 sm:p-8 hover:border-slate-300 transition border border-slate-200 space-y-3"
              >
                <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                  {item.tag}
                </span>
                <h3 className="text-xl font-extrabold text-[#0A1628] m-0">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed m-0">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-16 px-4 sm:px-6 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto space-y-10">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] text-center m-0">
            Why <span className="text-[#2563EB]">CentralCore + CloudBeds?</span>
          </h2>

          <div className="overflow-x-auto bg-white rounded-3xl shadow-2xs border border-slate-200">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th className="px-5 py-4 font-bold">Feature</th>
                  <th className="px-5 py-4 font-bold">
                    CentralCore + CloudBeds
                  </th>
                  <th className="px-5 py-4 font-bold">Traditional Systems</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                <tr className="hover:bg-slate-50/80 transition">
                  <td className="px-5 py-4 font-bold text-[#0A1628]">
                    Unified Healthcare + Hospitality
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Yes
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500">No</td>
                </tr>

                <tr className="hover:bg-slate-50/80 transition">
                  <td className="px-5 py-4 font-bold text-[#0A1628]">
                    CloudBeds PMS Integration
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Yes
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500">No</td>
                </tr>

                <tr className="hover:bg-slate-50/80 transition">
                  <td className="px-5 py-4 font-bold text-[#0A1628]">
                    Real‑time Sync
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                      Instant
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500">Delayed</td>
                </tr>

                <tr className="hover:bg-slate-50/80 transition">
                  <td className="px-5 py-4 font-bold text-[#0A1628]">
                    Guest + Patient Profiles
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                      Unified
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500">Separate</td>
                </tr>

                <tr className="hover:bg-slate-50/80 transition">
                  <td className="px-5 py-4 font-bold text-[#0A1628]">
                    Automation &amp; AI
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                      Advanced
                    </span>
                  </td>
                  <td className="px-5 py-4 text-slate-500">Basic</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="text-center pt-2">
            <a
              href="https://www.cloudbeds.com/request-a-demo/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-[#0A1628] hover:bg-slate-800 text-white px-8 py-4 rounded-full text-sm font-bold transition shadow-2xs"
            >
              Book a Demo for Hotels
            </a>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 px-4 sm:px-6 bg-slate-50 border-t border-slate-200">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-2xs text-center space-y-6">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Transform Your{" "}
            <span className="text-[#2563EB]">Hospitality Operations</span>
          </h2>

          <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto m-0">
            Deliver exceptional guest experiences with the combined power of
            CentralCore and CloudBeds.
          </p>

          <div className="pt-2">
            <a
              href="https://www.cloudbeds.com/pricing/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-[#2563EB] hover:bg-blue-700 text-white px-8 py-4 rounded-full text-sm font-bold transition shadow-2xs"
            >
              Explore Pricing
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}