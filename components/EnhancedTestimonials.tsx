// components/Testimonials.tsx
export default function Testimonials() {
  const testimonials = [
    {
      quote:
        "CentralCore transformed our hospital operations. Patient care is faster, records are secure, and billing is seamless.",
      name: "Dr. Gbenga Adewale",
      subtitle: "Rivers State. Ultimate Specialist Hospital",
    },
    {
      quote:
        "The best EMR system we've used. Laboratory integration and reporting saved us hours every day.",
      name: "Prof. Dennies Alasia",
      subtitle: "Rivers State. Althahaus Medical Center",
    },
    {
      quote:
        "Ward management and pharmacy module are game-changers. Highly recommend CentralCore.",
      name: "Dr. Franca Ikimalo",
      subtitle: "Rivers State. Prime Medical Consultants",
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 bg-slate-50 text-[#0A1628] border-t border-slate-200">
      <div className="max-w-7xl mx-auto">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            Customer Stories
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Trusted by Leading{" "}
            <span className="text-[#2563EB]">Healthcare Providers</span>
          </h2>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {testimonials.map((t, index) => (
            <div
              key={index}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xs flex flex-col justify-between space-y-6"
            >
              <p className="text-sm sm:text-base italic leading-relaxed text-slate-700 m-0">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="pt-4 border-t border-slate-200">
                <p className="font-extrabold text-base text-[#0A1628] m-0">
                  {t.name}
                </p>

                <p className="text-xs font-bold text-[#2563EB] mt-1 m-0">
                  {t.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}