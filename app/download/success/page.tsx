import Link from "next/link";

export default function DownloadSuccess() {
  return (
    <section className="min-h-screen bg-slate-50 text-[#0A1628] py-20 px-4 sm:px-6 flex items-center justify-center">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-2xs text-center space-y-5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-emerald-600" />
          Installer Ready
        </div>

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] m-0">
          Download <span className="text-[#2563EB]">Started</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
          Your download has begun. If it doesn’t start automatically, please try
          again.
        </p>

        <div className="pt-3 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="inline-block px-6 py-3 bg-[#0A1628] hover:bg-slate-800 text-white rounded-full text-xs font-bold shadow-2xs transition"
          >
            ← Return to Home
          </Link>

          <Link
            href="/download"
            className="inline-block px-6 py-3 bg-white hover:bg-slate-100 text-[#0A1628] border border-slate-300 rounded-full text-xs font-bold shadow-2xs transition"
          >
            Download Again
          </Link>
        </div>
      </div>
    </section>
  );
}