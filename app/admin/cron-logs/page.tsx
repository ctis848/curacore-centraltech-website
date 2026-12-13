"use client";

import { useEffect, useMemo, useState } from "react";

// -----------------------------------------------------
// TYPE DEFINITIONS
// -----------------------------------------------------
interface CronLog {
  id: string;
  job_name: string;
  status: "success" | "failed" | "running" | "warning" | "info";
  message: string;
  error?: string | null;
  created_at: string;
  metadata?: any;
}

interface DashboardStats {
  lastRun: string | null;
  nextRun: string | null;
  remindersToday: number;
  failuresToday: number;
  perDayCounts: { date: string; count: number }[];
}

// -----------------------------------------------------
// CONSTANTS
// -----------------------------------------------------
const PAGE_SIZE = 20;
const AUTO_REFRESH_MS = 30_000;

// -----------------------------------------------------
// TOAST COMPONENT
// -----------------------------------------------------
function Toast({
  message,
  type,
}: {
  message: string;
  type: "success" | "error";
}) {
  return (
    <div
      className={`
        fixed top-5 right-5 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-semibold z-50
        transition-all duration-300
        ${type === "success" ? "bg-emerald-600" : "bg-red-600"}
      `}
    >
      {message}
    </div>
  );
}

// -----------------------------------------------------
// COMPONENT
// -----------------------------------------------------
export default function CronLogsPage() {
  const [logs, setLogs] = useState<CronLog[]>([]);
  const [filtered, setFiltered] = useState<CronLog[]>([]);
  const [loading, setLoading] = useState(true);

  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [page, setPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState<CronLog | null>(null);

  const [runningCron, setRunningCron] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);

  // ROLE-BASED ACCESS
  const userRole = "admin"; // Replace with real auth later

  // -----------------------------------------------------
  // LOAD LOGS (with auto-refresh)
  // -----------------------------------------------------
  useEffect(() => {
    loadLogs();
    const interval = setInterval(loadLogs, AUTO_REFRESH_MS);
    return () => clearInterval(interval);
  }, []);

  async function loadLogs() {
    try {
      const res = await fetch("/api/admin/cron-logs");
      const json = await res.json();

      if (json.success) {
        setLogs(json.data);
      }
    } catch (err) {
      console.error("Failed to load cron logs:", err);
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------------------------------
  // MANUAL RUN CRON
  // -----------------------------------------------------
  async function runCronNow() {
    try {
      setRunningCron(true);
      setShowConfirm(false);

      const res = await fetch("/api/cron/send-renewal-reminders");
      const json = await res.json();

      if (json.success) {
        setToast({
          message: `Cron executed successfully. Sent: ${json.count}`,
          type: "success",
        });
        await loadLogs();
      } else {
        setToast({
          message: "Cron executed but returned an error.",
          type: "error",
        });
      }
    } catch {
      setToast({ message: "Failed to run cron.", type: "error" });
    } finally {
      setRunningCron(false);

      setTimeout(() => setToast(null), 3000);
    }
  }

  // -----------------------------------------------------
  // CONFIRMATION MODAL
  // -----------------------------------------------------
  const ConfirmModal = () => (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-3xl shadow-xl p-6 sm:p-7 w-full max-w-sm space-y-4 border border-slate-200">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
          Manual Execution
        </div>
        <h2 className="text-lg font-extrabold text-[#0A1628] m-0">
          Run Cron Now?
        </h2>
        <p className="text-sm text-slate-600 m-0">
          This will immediately execute the renewal reminder cron job.
        </p>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowConfirm(false)}
            className="px-4 py-2 border border-slate-300 bg-white text-[#0A1628] rounded-full hover:bg-slate-100 text-xs font-bold transition"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={runCronNow}
            className="px-5 py-2 bg-[#2563EB] text-white rounded-full hover:bg-blue-700 text-xs font-bold transition"
          >
            Yes, Run Now
          </button>
        </div>
      </div>
    </div>
  );

  // -----------------------------------------------------
  // FILTERING
  // -----------------------------------------------------
  useEffect(() => {
    let rows = [...logs];

    if (status !== "ALL") {
      rows = rows.filter((l) => l.status === status);
    }

    if (search.trim()) {
      const term = search.toLowerCase();
      rows = rows.filter(
        (l) =>
          l.message.toLowerCase().includes(term) ||
          (l.error || "").toLowerCase().includes(term) ||
          l.job_name.toLowerCase().includes(term)
      );
    }

    if (dateFrom) {
      const from = new Date(dateFrom);
      rows = rows.filter((l) => new Date(l.created_at) >= from);
    }

    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      rows = rows.filter((l) => new Date(l.created_at) <= to);
    }

    setFiltered(rows);
    setPage(1);
  }, [logs, status, search, dateFrom, dateTo]);

  // -----------------------------------------------------
  // DASHBOARD STATS
  // -----------------------------------------------------
  const stats: DashboardStats = useMemo(() => {
    if (logs.length === 0) {
      return {
        lastRun: null,
        nextRun: null,
        remindersToday: 0,
        failuresToday: 0,
        perDayCounts: [],
      };
    }

    const sorted = [...logs].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    const lastRun = sorted[0]?.created_at || null;

    const now = new Date();
    const next = new Date();
    next.setDate(now.getDate() + 1);
    next.setHours(0, 5, 0, 0);
    const nextRun = next.toISOString();

    const todayStr = new Date().toISOString().split("T")[0];

    let remindersToday = 0;
    let failuresToday = 0;

    const perDayMap: Record<string, number> = {};

    for (const log of logs) {
      const d = new Date(log.created_at).toISOString().split("T")[0];

      if (!perDayMap[d]) perDayMap[d] = 0;
      perDayMap[d] += 1;

      if (d === todayStr && log.job_name === "renewal_reminder") {
        if (log.status === "info" || log.status === "success") {
          remindersToday += 1;
        }
        if (log.status === "failed" || log.status === "warning") {
          failuresToday += 1;
        }
      }
    }

    const perDayCounts = Object.entries(perDayMap)
      .map(([date, count]) => ({ date, count }))
      .sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );

    return {
      lastRun,
      nextRun,
      remindersToday,
      failuresToday,
      perDayCounts,
    };
  }, [logs]);

  // -----------------------------------------------------
  // PAGINATION
  // -----------------------------------------------------
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  // -----------------------------------------------------
  // STATUS BADGE COLORS
  // -----------------------------------------------------
  function statusBadge(s: CronLog["status"]) {
    switch (s) {
      case "success":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "failed":
        return "bg-red-50 text-red-700 border-red-200";
      case "warning":
        return "bg-amber-50 text-amber-800 border-amber-200";
      case "running":
        return "bg-blue-50 text-[#2563EB] border-blue-200";
      case "info":
        return "bg-slate-100 text-[#0A1628] border-slate-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  }

  // -----------------------------------------------------
  // SIMPLE LINE GRAPH
  // -----------------------------------------------------
  function RemindersGraph() {
    const data = stats.perDayCounts;
    if (data.length === 0) {
      return (
        <div className="text-sm text-slate-500">
          No data yet for reminders per day.
        </div>
      );
    }

    const max = Math.max(...data.map((d) => d.count), 1);
    const width = 320;
    const height = 120;
    const padding = 20;

    const points = data.map((d, i) => {
      const x =
        padding +
        (i / Math.max(1, data.length - 1)) * (width - padding * 2);
      const y =
        height - padding - (d.count / max) * (height - padding * 2);
      return { x, y };
    });

    const path = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
      .join(" ");

    return (
      <div className="space-y-2">
        <svg
          width={width}
          height={height}
          className="border border-slate-200 rounded-xl bg-slate-50"
        >
          <path d={path} fill="none" stroke="#2563EB" strokeWidth={2} />
          {points.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={3.5} fill="#2563EB" />
          ))}
        </svg>
        <div className="flex flex-wrap gap-3 text-xs text-slate-600">
          {data.map((d) => (
            <span key={d.date}>
              {d.date}: <strong className="text-[#0A1628]">{d.count}</strong>
            </span>
          ))}
        </div>
      </div>
    );
  }

  // -----------------------------------------------------
  // RENDER
  // -----------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
        {/* TOAST */}
        {toast && <Toast message={toast.message} type={toast.type} />}

        {/* CONFIRM MODAL */}
        {showConfirm && <ConfirmModal />}

        {/* HEADER + MANUAL CRON BUTTON */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Automation Monitor
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Cron Job <span className="text-[#2563EB]">Dashboard</span>
            </h1>
            <p className="text-xs font-medium text-slate-500 mt-1 m-0">
              Auto-refresh every 30 seconds
            </p>
          </div>

          {userRole === "admin" && (
            <button
              type="button"
              onClick={() => setShowConfirm(true)}
              disabled={runningCron}
              className={`px-5 py-2.5 rounded-full text-xs font-bold shadow-2xs flex items-center gap-2 transition self-start md:self-auto shrink-0 ${
                runningCron
                  ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                  : "bg-[#0A1628] text-white hover:bg-slate-800"
              }`}
            >
              {runningCron && (
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              {runningCron ? "Running…" : "Run Cron Now"}
            </button>
          )}
        </div>

        {/* DASHBOARD CARDS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl shadow-2xs p-5 border border-slate-200 hover:border-blue-300 transition">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Last Run
            </p>
            <p className="text-sm font-bold text-[#0A1628] mt-2 m-0">
              {stats.lastRun
                ? new Date(stats.lastRun).toLocaleString("en-NG", {
                    timeZone: "Africa/Lagos",
                  })
                : "—"}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-2xs p-5 border border-slate-200 hover:border-blue-300 transition">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Next Run (assumed)
            </p>
            <p className="text-sm font-bold text-[#0A1628] mt-2 m-0">
              {stats.nextRun
                ? new Date(stats.nextRun).toLocaleString("en-NG", {
                    timeZone: "Africa/Lagos",
                  })
                : "—"}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-2xs p-5 border border-slate-200 hover:border-blue-300 transition">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Reminders Sent Today
            </p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-2 m-0">
              {stats.remindersToday}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-2xs p-5 border border-slate-200 hover:border-blue-300 transition">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Failures Today
            </p>
            <p className="text-2xl font-extrabold text-red-700 mt-2 m-0">
              {stats.failuresToday}
            </p>
          </div>
        </div>

        {/* GRAPH */}
        <div className="bg-white rounded-2xl shadow-2xs p-6 border border-slate-200 space-y-3">
          <h2 className="text-base font-bold text-[#0A1628] m-0">
            Reminders Per Day
          </h2>
          <RemindersGraph />
        </div>

        {/* FILTERS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 bg-white p-5 rounded-2xl shadow-2xs border border-slate-200">
          <select
            className="border border-slate-300 bg-white text-[#0A1628] px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
            <option value="warning">Warning</option>
            <option value="running">Running</option>
            <option value="info">Info</option>
          </select>

          <input
            type="text"
            placeholder="Search message, job name, or error…"
            className="border border-slate-300 bg-white text-[#0A1628] px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <input
            type="date"
            className="border border-slate-300 bg-white text-[#0A1628] px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
          />

          <input
            type="date"
            className="border border-slate-300 bg-white text-[#0A1628] px-3.5 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
          />

          <button
            type="button"
            onClick={loadLogs}
            className="bg-[#2563EB] text-white rounded-full px-5 py-2.5 text-xs font-bold hover:bg-blue-700 transition"
          >
            Refresh
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading logs…
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            No logs found.
          </div>
        )}

        {/* TABLE + PAGINATION */}
        {!loading && filtered.length > 0 && (
          <div className="space-y-4">
            <div className="bg-white shadow-2xs rounded-2xl overflow-x-auto border border-slate-200">
              <table className="min-w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                    <th className="px-4 py-3.5 font-bold">Date</th>
                    <th className="px-4 py-3.5 font-bold">Job</th>
                    <th className="px-4 py-3.5 font-bold">Status</th>
                    <th className="px-4 py-3.5 font-bold">Message</th>
                    <th className="px-4 py-3.5 font-bold">Error</th>
                    <th className="px-4 py-3.5 font-bold text-center">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {paginated.map((log) => (
                    <tr
                      key={log.id}
                      className="hover:bg-slate-50/80 transition"
                    >
                      <td className="px-4 py-3.5 text-slate-700 whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString("en-NG", {
                          timeZone: "Africa/Lagos",
                        })}
                      </td>

                      <td className="px-4 py-3.5 font-bold text-[#0A1628] whitespace-nowrap">
                        {log.job_name}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-bold border ${statusBadge(
                            log.status
                          )}`}
                        >
                          {log.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-slate-700">
                        {log.message}
                      </td>

                      <td className="px-4 py-3.5 text-red-700 font-medium">
                        {log.error || "—"}
                      </td>

                      <td className="px-4 py-3.5 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedLog(log)}
                          className="text-xs font-bold text-[#2563EB] hover:underline"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination controls */}
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-600 pt-1">
              <span>
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={`px-4 py-2 rounded-full border transition ${
                    page === 1
                      ? "text-slate-400 border-slate-200 bg-white cursor-not-allowed"
                      : "text-[#0A1628] border-slate-300 bg-white hover:bg-slate-100"
                  }`}
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() =>
                    setPage((p) => Math.min(totalPages, p + 1))
                  }
                  className={`px-4 py-2 rounded-full border transition ${
                    page === totalPages
                      ? "text-slate-400 border-slate-200 bg-white cursor-not-allowed"
                      : "text-[#0A1628] border-slate-300 bg-white hover:bg-slate-100"
                  }`}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* VIEW DETAILS MODAL */}
        {selectedLog && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-7 max-w-xl w-full space-y-4 border border-slate-200">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#0A1628] m-0">
                  Log Details
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedLog(null)}
                  className="text-xs font-bold text-slate-500 hover:text-[#0A1628]"
                >
                  Close
                </button>
              </div>

              <div className="space-y-2.5 text-sm text-slate-700">
                <p className="m-0">
                  <span className="font-bold text-[#0A1628]">ID:</span>{" "}
                  {selectedLog.id}
                </p>
                <p className="m-0">
                  <span className="font-bold text-[#0A1628]">Job:</span>{" "}
                  {selectedLog.job_name}
                </p>
                <p className="m-0">
                  <span className="font-bold text-[#0A1628]">Status:</span>{" "}
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${statusBadge(
                      selectedLog.status
                    )}`}
                  >
                    {selectedLog.status}
                  </span>
                </p>
                <p className="m-0">
                  <span className="font-bold text-[#0A1628]">Date:</span>{" "}
                  {new Date(selectedLog.created_at).toLocaleString("en-NG", {
                    timeZone: "Africa/Lagos",
                  })}
                </p>
                <p className="m-0">
                  <span className="font-bold text-[#0A1628]">Message:</span>{" "}
                  {selectedLog.message}
                </p>
                <p className="m-0">
                  <span className="font-bold text-[#0A1628]">Error:</span>{" "}
                  {selectedLog.error || "—"}
                </p>

                {selectedLog.metadata && (
                  <div className="pt-1">
                    <p className="font-bold text-[#0A1628] mb-1 m-0">
                      Metadata:
                    </p>
                    <pre className="bg-slate-100 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 overflow-auto m-0">
                      {JSON.stringify(selectedLog.metadata, null, 2)}
                    </pre>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedLog(null)}
                  className="px-5 py-2 bg-[#0A1628] text-white rounded-full hover:bg-slate-800 text-xs font-bold transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}