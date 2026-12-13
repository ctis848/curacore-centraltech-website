"use client";

export default function HotelOnboardingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <section className="bg-white border-b border-slate-200 py-16 sm:py-24 px-4 sm:px-6 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
          Quick Setup Guide
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0A1628] m-0">
          Hotel <span className="text-[#2563EB]">Onboarding</span>
        </h1>
        <p className="text-sm sm:text-lg text-slate-600 max-w-3xl mx-auto m-0">
          Start your journey with CentralCore + CloudBeds in a few simple steps.
        </p>
      </section>

      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              {
                step: "1",
                title: "Create Your Account",
                desc: "Register your hotel and set up your CentralCore dashboard.",
              },
              {
                step: "2",
                title: "Connect CloudBeds",
                desc: "Link your CloudBeds PMS for unified operations.",
              },
              {
                step: "3",
                title: "Go Live",
                desc: "Start managing guests, bookings, and operations instantly.",
              },
            ].map((s, i) => (
              <div
                key={i}
                className="bg-white rounded-3xl shadow-2xs p-6 sm:p-8 border border-slate-200 text-center space-y-4"
              >
                <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xl font-extrabold">
                  {s.step}
                </span>
                <h3 className="text-xl font-extrabold text-[#0A1628] m-0">
                  {s.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed m-0">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="text-center">
            <a
              href="/demo"
              className="inline-block bg-[#2563EB] hover:bg-blue-700 text-white px-8 py-4 rounded-full text-sm font-bold transition shadow-2xs"
            >
              Start Onboarding
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}