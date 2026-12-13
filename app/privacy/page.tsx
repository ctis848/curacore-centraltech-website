// app/privacy/page.tsx
import Image from "next/image";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      {/* Hero */}
      <section className="relative h-[75vh] min-h-[480px] w-full border-b border-slate-200 overflow-hidden">
        <Image
          src="/privacy-hero.jpg"
          alt="Shield protecting patient privacy and data"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-[#0A1628]/75" />

        <div className="relative z-10 h-full max-w-7xl mx-auto flex flex-col justify-center items-center text-center text-white px-4 sm:px-6 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Compliance
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight m-0">
            Privacy <span className="text-[#2563EB]">Policy</span>
          </h1>

          <p className="text-sm sm:text-xl text-slate-200 max-w-4xl m-0">
            Your patient data privacy is our highest priority · Last updated:
            December 22, 2025
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-2xs space-y-4">
          <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
            Data Protection
          </span>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
            CentralCore EMR protects sensitive clinical, operational, and
            account records with strict access controls and privacy safeguards.
          </p>
        </div>
      </section>
    </div>
  );
}