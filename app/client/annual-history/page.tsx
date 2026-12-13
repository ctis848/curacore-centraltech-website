"use client";

export default function AnnualHistoryPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Client Billing
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Annual <span className="text-[#2563EB]">20%</span> History
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Show all annual 20% maintenance/renewal payments and their status.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>20% Annual Maintenance</span>
          </div>
        </div>

        {/* CONTENT CARD */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold text-[#0A1628] m-0">
              Renewal &amp; Maintenance Ledger
            </h2>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
              0 Records
            </span>
          </div>

          <p className="text-sm text-slate-500 m-0">
            No annual 20% maintenance or renewal payment records found yet.
          </p>
        </div>
      </div>
    </div>
  );
}