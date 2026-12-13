import { supabaseAdmin } from "@/lib/supabase/admin";

interface LicenseRequestStats {
  total: number;
  approved: number;
  rejected: number;
}

export default async function AnalyticsPage() {
  const supabase = supabaseAdmin;

  let counts: LicenseRequestStats = { total: 0, approved: 0, rejected: 0 };

  try {
    const { data } = await supabase.rpc("license_request_stats");
    if (data && typeof data === "object") {
      const record = Array.isArray(data) ? data[0] : data;
      counts = {
        total: Number(record?.total ?? 0),
        approved: Number(record?.approved ?? 0),
        rejected: Number(record?.rejected ?? 0),
      };
    }
  } catch {
    counts = { total: 0, approved: 0, rejected: 0 };
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Analytics
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Analytics <span className="text-[#2563EB]">Overview</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Summary of license request volume, approvals, and rejections.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Requests:</span>
            <span>{counts.total}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-2xs hover:border-blue-300 transition">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Total Requests
              </h2>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200">
                All
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#0A1628]">
              {counts.total}
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-2xs hover:border-blue-300 transition">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Approved
              </h2>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Active
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#0A1628]">
              {counts.approved}
            </p>
          </div>

          <div className="p-6 bg-white border border-slate-200 rounded-2xl shadow-2xs hover:border-blue-300 transition">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Rejected
              </h2>
              <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200">
                Declined
              </span>
            </div>
            <p className="mt-3 text-3xl font-extrabold text-[#0A1628]">
              {counts.rejected}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}