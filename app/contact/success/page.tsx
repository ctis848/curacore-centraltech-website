import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function SuccessPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1628]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center pt-28 pb-16 px-4 sm:px-6">
        <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-2xs text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            Submission Confirmed
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] m-0">
            Message Sent <span className="text-[#2563EB]">Successfully</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
            Thank you for contacting us. We will get back to you shortly.
          </p>

          <div className="pt-3 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="px-6 py-3 rounded-full bg-[#0A1628] hover:bg-slate-800 text-white text-xs font-bold shadow-2xs transition"
            >
              Return to Home
            </Link>

            <Link
              href="/contact"
              className="px-6 py-3 rounded-full bg-white hover:bg-slate-100 text-[#0A1628] border border-slate-300 text-xs font-bold shadow-2xs transition"
            >
              Send Another Message
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}