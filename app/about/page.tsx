import Link from "next/link";
import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0A1628]">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-16 md:pt-24 md:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore EMR &bull; By CTIS Technology
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.08] text-[#0A1628]">
            About{" "}
            <span className="text-[#2563EB]">CentralCore EMR.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-xl leading-relaxed">
            Empowering Healthcare Excellence Across Africa — engineered in Lagos
            to help clinicians focus on care while unifying hospital operations.
          </p>

          <div className="flex flex-wrap gap-3.5 pt-1">
            <Link
              href="/buy"
              className="bg-[#0A1628] text-white px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-800 transition shadow-2xs"
            >
              Get Started Today
            </Link>
            <Link
              href="/contact"
              className="border border-slate-300 bg-white text-[#0A1628] px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-50 transition"
            >
              Contact Our Team
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-[320px] sm:h-[420px] w-full rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-2xs">
            <Image
              src="/about-hero.jpg"
              alt="Diverse team of smiling doctors and nurses representing healthcare excellence"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>
        </div>
      </section>

      {/* Company Story */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                Our Story
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
                Built in Lagos for Modern Care
              </h2>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed m-0">
                Founded in the vibrant city of{" "}
                <strong className="text-[#0A1628]">Lagos, Nigeria</strong> in
                2025, Central Tech Information Systems Ltd. was born from a deep
                frustration: talented doctors and nurses across Africa were
                spending more time fighting paper chaos than saving lives.
              </p>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed m-0">
                We refused to accept that reality. With a passion to transform
                healthcare, we created{" "}
                <strong className="text-[#0A1628]">CentralCore EMR</strong> —
                not just another software, but a reliable, proudly African-built
                solution that puts clinicians in control and patients first.
              </p>

              <p className="text-base sm:text-lg text-[#0A1628] leading-relaxed font-semibold m-0">
                Today, healthcare teams trust CentralCore to deliver faster,
                safer, and smarter care — proving that world-class technology
                can be built right here and scale across the continent.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-3xl h-80 sm:h-96 flex items-center justify-center p-8 text-center text-slate-500 text-base font-medium shadow-2xs">
                Your Team or Office Photo Here (Optional)
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-50 rounded-3xl p-8 sm:p-10 border border-slate-200 shadow-2xs space-y-4">
              <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200">
                Mission
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
                Our Mission
              </h3>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed m-0">
                To equip every healthcare provider in Africa with secure,
                affordable, and powerful digital tools that save time, reduce
                errors, and dramatically improve patient outcomes — no matter the
                size of the facility.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 sm:p-10 border border-[#2563EB]/40 shadow-2xs space-y-4">
              <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200">
                Vision
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] m-0">
                Our Vision
              </h3>
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed m-0">
                A continent where no patient suffers because of outdated records,
                where every clinician has instant access to life-saving
                information, and where African healthcare stands shoulder-to-shoulder
                with the best in the world — powered by technology built at home.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              Core Strengths
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
              Why Healthcare Providers Choose CentralCore
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="bg-white rounded-2xl shadow-2xs p-6 sm:p-8 border border-slate-200 hover:border-blue-300 transition">
              <div className="text-4xl mb-4">🇳🇬</div>
              <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                Proudly Built in Nigeria
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
                Designed around local realities — understanding power,
                connectivity, and operational workflows from day one.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-2xs p-6 sm:p-8 border border-slate-200 hover:border-blue-300 transition">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                Maximum Security &amp; Privacy
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
                Strong data protection, controlled access, and compliance-minded
                architecture — keeping patient records safe and reliable.
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-2xs p-6 sm:p-8 border border-slate-200 hover:border-blue-300 transition">
              <div className="text-4xl mb-4">⚡</div>
              <h3 className="text-xl font-bold text-[#0A1628] mb-2">
                Fast, Intuitive &amp; Life-Saving
              </h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
                Built for clinical speed — workflows that save hours every day so
                teams can focus on caring for patients.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-white border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-12 md:p-14 text-center space-y-7 shadow-2xs">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            CentralCore by CTIS Technology
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Ready to Join the Future of Healthcare?
          </h2>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
            <Link
              href="/buy"
              className="bg-[#2563EB] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-blue-700 transition shadow-2xs inline-block"
            >
              Get Started Today
            </Link>
            <Link
              href="/contact"
              className="bg-[#0A1628] text-white px-8 py-4 rounded-full text-sm sm:text-base font-semibold hover:bg-slate-800 transition shadow-2xs inline-block"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}