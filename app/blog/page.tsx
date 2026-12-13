// app/blog/page.tsx
import Link from "next/link";
import Image from "next/image";

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      {/* Hero with EMR Interface Background */}
      <section className="relative h-[75vh] min-h-[480px] w-full border-b border-slate-200 overflow-hidden">
        <Image
          src="/blog-hero.jpg"
          alt="Modern EMR software interface on computer screen"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-[#0A1628]/75" />

        <div className="relative z-10 h-full max-w-7xl mx-auto flex flex-col justify-center items-center text-center text-white px-4 sm:px-6 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Editorial
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight m-0">
            CentralCore <span className="text-[#2563EB]">Blog</span>
          </h1>

          <p className="text-base sm:text-xl text-slate-200 max-w-2xl m-0">
            Insights, Tips &amp; Updates from Healthcare IT Experts
          </p>
        </div>
      </section>

      {/* Coming Soon */}
      <section className="py-16 sm:py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-2xs text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
            Coming Soon
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Blog Coming Soon
          </h2>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl mx-auto m-0">
            Stay tuned for expert articles on EMR best practices, Nigerian
            healthcare digitalization, patient data security, offline EMR tips,
            and success stories from hospitals using CentralCore.
          </p>

          <p className="text-xs sm:text-sm font-semibold text-slate-500 max-w-2xl mx-auto m-0">
            Topics include: Going Paperless, Training Your Staff, Regulatory
            Compliance, and more.
          </p>

          <div className="pt-2">
            <Link
              href="/contact"
              className="inline-block bg-[#2563EB] hover:bg-blue-700 text-white px-8 py-4 rounded-full text-sm font-bold transition shadow-2xs"
            >
              Get Notified When We Launch
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}