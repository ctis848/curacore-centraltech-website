import { supabaseAdmin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

interface AuditLogRecord {
  id: string | number;
  action: string | null;
  details: string | null;
  userId: string | null;
  createdAt: string;
}

export default async function AuditLogsPage() {
  const supabase = supabaseAdmin;

  const { data: logs } = await supabase
    .from("AuditLog")
    .select("*")
    .order("createdAt", { ascending: false });

  const entries: AuditLogRecord[] = Array.isArray(logs) ? logs : [];

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Security &amp; Compliance
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Audit <span className="text-[#2563EB]">Logs</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Chronological record of actions, details, operators, and timestamps.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Events:</span>
            <span>{entries.length}</span>
          </div>
        </div>

        <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-2xs">
          <table className="w-full border-collapse text-sm text-left">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                <th className="px-4 py-3.5 font-bold">Action</th>
                <th className="px-4 py-3.5 font-bold">Details</th>
                <th className="px-4 py-3.5 font-bold">User</th>
                <th className="px-4 py-3.5 font-bold">Time</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {entries.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    No audit log records found.
                  </td>
                </tr>
              ) : (
                entries.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-slate-50/80 transition"
                  >
                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                        {log.action || "EVENT"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 align-top text-slate-700">
                      {log.details || "—"}
                    </td>
                    <td className="px-4 py-3.5 align-top font-semibold text-[#0A1628] whitespace-nowrap">
                      {log.userId || "System"}
                    </td>
                    <td className="px-4 py-3.5 align-top text-slate-600 whitespace-nowrap">
                      {log.createdAt
                        ? new Date(log.createdAt).toLocaleString()
                        : "—"}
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