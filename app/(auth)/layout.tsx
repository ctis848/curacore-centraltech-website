import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-[#2563EB] text-white font-bold flex items-center justify-center text-lg shadow-2xs">
              C
            </span>
            <span className="text-left leading-tight">
              <span className="block font-extrabold text-base tracking-tight text-[#0A1628]">
                CentralCore
              </span>
              <span className="block text-[10px] font-bold tracking-widest uppercase text-slate-400">
                BY CTIS TECHNOLOGY
              </span>
            </span>
          </Link>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xs">
          {children}
        </div>
      </div>
    </div>
  );
}