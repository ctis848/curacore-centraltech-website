import { supabaseAdmin } from "@/lib/supabase/admin";

export default async function LicenseHistoryPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = supabaseAdmin;

  const { data: licenses } = await supabase
    .from("License")
    .select("*")
    .eq("userId", params.id)
    .order("createdAt", { ascending: false });

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore License Audit
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              License <span className="text-[#2563EB]">History</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Chronological record of issued license keys and statuses.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Licenses:</span>
            <span>{licenses?.length ?? 0}</span>
          </div>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                <th className="px-4 py-3.5 font-bold">Product</th>
                <th className="px-4 py-3.5 font-bold">License Key</th>
                <th className="px-4 py-3.5 font-bold">Status</th>
                <th className="px-4 py-3.5 font-bold">Created</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {!licenses || licenses.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-slate-500 text-sm"
                  >
                    No license history found.
                  </td>
                </tr>
              ) : (
                licenses.map((l) => (
                  <tr
                    key={l.id}
                    className="hover:bg-slate-50/80 transition"
                  >
                    <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                      {l.productName}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-700 break-all">
                      {l.licenseKey}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${
                          l.status === "ACTIVE"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {l.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {new Date(l.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}