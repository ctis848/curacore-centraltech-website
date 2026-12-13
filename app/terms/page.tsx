// app/terms/page.tsx
import Link from "next/link";
import Image from "next/image";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      {/* Hero */}
      <section className="relative h-[75vh] min-h-[480px] w-full border-b border-slate-200 overflow-hidden">
        <Image
          src="/terms-hero.jpg"
          alt="Legal agreement and contract document"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-[#0A1628]/75" />

        <div className="relative z-10 h-full max-w-7xl mx-auto flex flex-col justify-center items-center text-center text-white px-4 sm:px-6 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Legal
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight m-0">
            Terms of <span className="text-[#2563EB]">Service</span>
          </h1>

          <p className="text-sm sm:text-xl text-slate-200 max-w-4xl m-0">
            Last updated: December 22, 2025
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-2xs space-y-8 text-slate-700">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              1. Acceptance of Terms
            </h2>
            <p className="text-sm sm:text-base leading-relaxed m-0">
              By accessing or using CentralCore EMR (&ldquo;the Service&rdquo;),
              you agree to be bound by these Terms of Service. If you do not
              agree, you may not use the Service.
            </p>
          </div>

          <div className="space-y-2 pt-6 border-t border-slate-200">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              2. Description of Service
            </h2>
            <p className="text-sm sm:text-base leading-relaxed m-0">
              CentralCore EMR is a cloud-based Electronic Medical Record (EMR)
              system provided by Central Tech Information Systems Ltd. for
              healthcare providers.
            </p>
          </div>

          <div className="space-y-2 pt-6 border-t border-slate-200">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              3. User Accounts &amp; Licenses
            </h2>
            <p className="text-sm sm:text-base leading-relaxed m-0">
              You are responsible for maintaining the confidentiality of your
              account credentials. Licenses are non-transferable and limited to
              the purchased quantity of users/computers.
            </p>
          </div>

          <div className="space-y-2 pt-6 border-t border-slate-200">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              4. Payment &amp; Subscription
            </h2>
            <p className="text-sm sm:text-base leading-relaxed m-0">
              Fees are charged monthly or one-time (Lifetime). Failure to pay may
              result in suspension of access.
            </p>
          </div>

          <div className="space-y-2 pt-6 border-t border-slate-200">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              5. Data Ownership &amp; Privacy
            </h2>
            <p className="text-sm sm:text-base leading-relaxed m-0">
              You own your patient data. We act as a data processor and comply
              with applicable privacy laws.
            </p>
          </div>

          <div className="space-y-2 pt-6 border-t border-slate-200">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              6. Prohibited Use
            </h2>
            <p className="text-sm sm:text-base leading-relaxed m-0">
              You may not use the Service for unlawful purposes, reverse engineer
              the software, or exceed licensed usage.
            </p>
          </div>

          <div className="space-y-2 pt-6 border-t border-slate-200">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              7. Termination
            </h2>
            <p className="text-sm sm:text-base leading-relaxed m-0">
              We may terminate or suspend access for violation of these terms.
            </p>
          </div>

          <div className="space-y-2 pt-6 border-t border-slate-200">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              8. Limitation of Liability
            </h2>
            <p className="text-sm sm:text-base leading-relaxed m-0">
              The Service is provided &ldquo;as is&rdquo;. We are not liable for
              data loss or indirect damages.
            </p>
          </div>

          <div className="space-y-2 pt-6 border-t border-slate-200">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
              9. Governing Law
            </h2>
            <p className="text-sm sm:text-base leading-relaxed m-0">
              These terms are governed by the laws of Nigeria.
            </p>
          </div>

          <p className="pt-6 border-t border-slate-200 text-center text-sm text-slate-600 m-0">
            <Link
              href="/contact"
              className="text-[#2563EB] font-bold hover:underline"
            >
              Contact us
            </Link>{" "}
            if you have questions about these terms.
          </p>
        </div>
      </section>
    </div>
  );
}