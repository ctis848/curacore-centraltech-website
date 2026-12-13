// app/security/page.tsx
import Link from "next/link";
import Image from "next/image";

export default function SecurityPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      {/* Hero */}
      <section className="relative h-[75vh] min-h-[480px] w-full border-b border-slate-200 overflow-hidden">
        <Image
          src="/security-hero.jpg"
          alt="Secure lock protecting digital health records"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-[#0A1628]/75" />

        <div className="relative z-10 h-full max-w-7xl mx-auto flex flex-col justify-center items-center text-center text-white px-4 sm:px-6 space-y-4">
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

      {/* Content */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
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
    </div>
  );
}