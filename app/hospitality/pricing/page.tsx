"use client";

export default function HospitalityPricingPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <section className="bg-white border-b border-slate-200 py-16 sm:py-24 px-4 sm:px-6 text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
          CentralCore Hospitality Plans
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#0A1628] m-0">
          Hospitality <span className="text-[#2563EB]">Pricing</span>
        </h1>
        <p className="text-sm sm:text-lg text-slate-600 max-w-3xl mx-auto m-0">
          Flexible pricing designed for hotels, resorts, guest houses, and
          serviced apartments.
        </p>
      </section>

      <section className="py-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {[
            {
              name: "Starter",
              price: "$49/mo",
              features: [
                "Basic PMS",
                "Reservations",
                "Guest Profiles",
                "Email Support",
              ],
            },
            {
              name: "Professional",
              price: "$129/mo",
              features: [
                "Full PMS",
                "Channel Manager",
                "Revenue Tools",
                "Guest Automation",
                "Priority Support",
              ],
            },
            {
              name: "Enterprise",
              price: "Custom",
              features: [
                "All Features",
                "API Access",
                "Custom Integrations",
                "Dedicated Manager",
              ],
            },
          ].map((plan, i) => (
            <div
              key={i}
              className="bg-white rounded-3xl shadow-2xs p-6 sm:p-8 border border-slate-200 hover:border-slate-300 transition flex flex-col justify-between space-y-6"
            >
              <div className="space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                  {plan.name}
                </span>
                <h3 className="text-2xl font-extrabold text-[#0A1628] m-0">
                  {plan.name}
                </h3>
                <p className="text-4xl font-extrabold text-[#2563EB] m-0">
                  {plan.price}
                </p>

                <ul className="text-sm text-slate-600 space-y-2.5 pt-2 border-t border-slate-200 list-none p-0 m-0">
                  {plan.features.map((f, j) => (
                    <li key={j}>• {f}</li>
                  ))}
                </ul>
              </div>

              <a
                href="https://www.cloudbeds.com/pricing/"
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center bg-[#0A1628] hover:bg-slate-800 text-white py-3.5 px-6 rounded-full font-bold text-xs shadow-2xs transition"
              >
                View CloudBeds Pricing
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}