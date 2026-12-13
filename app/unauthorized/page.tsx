import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-[#0A1628] p-6">
      <div className="max-w-lg w-full bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-2xs text-center space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 text-xs font-bold uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-red-600" />
          Access Restricted
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A1628] m-0">
          You are not authorized to access this page.
        </h1>

        <p className="text-sm text-slate-600 leading-relaxed m-0">
          Please contact the administrator if you believe this is a mistake.
        </p>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-block px-6 py-3 rounded-full bg-[#0A1628] hover:bg-slate-800 text-white text-xs font-bold shadow-2xs transition"
          >
            Return to Home
          </Link>
        </div>
      </div>
    </div>
  );
}