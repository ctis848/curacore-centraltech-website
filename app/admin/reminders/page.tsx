"use client";

import { useEffect, useState } from "react";

interface ReminderLogRecord {
  company_name?: string | null;
  reminder_key?: string | null;
  reminder_date?: string | null;
  sent_at?: string | null;
}

export default function ReminderLogsPage() {
  const [logs, setLogs] = useState<ReminderLogRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadLogs() {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/reminders");
        const data = await res.json();
        setLogs(data.logs || []);
      } finally {
        setLoading(false);
      }
    }
    loadLogs();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-7xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Renewal Notifications
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Reminder <span className="text-[#2563EB]">Logs</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Audit trail of automated and manual license renewal reminders sent to clients.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Logs:</span>
            <span>{loading ? "…" : logs.length}</span>
          </div>
        </div>

        {/* CONTENT */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading...
          </div>
        ) : logs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            No reminder logs found.
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-2xl border border-slate-200 shadow-2xs">
            <table className="w-full border-collapse text-sm text-left">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                  <th className="border-b border-slate-200 px-4 py-3.5 font-bold">
                    Company
                  </th>
                  <th className="border-b border-slate-200 px-4 py-3.5 font-bold">
                    Reminder Type
                  </th>
                  <th className="border-b border-slate-200 px-4 py-3.5 font-bold">
                    Reminder Date
                  </th>
                  <th className="border-b border-slate-200 px-4 py-3.5 font-bold">
                    Sent At
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {logs.map((log, idx) => {
                  const reminderType =
                    log.reminder_key?.split("-").pop() || "—";

                  return (
                    <tr
                      key={idx}
                      className="hover:bg-slate-50/80 transition"
                    >
                      <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                        {log.company_name || "—"}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                          {reminderType}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                        {log.reminder_date || "—"}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {log.sent_at || "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}