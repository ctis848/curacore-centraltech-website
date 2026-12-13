"use client";

import { useEffect, useState } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement,
  Tooltip,
  Legend
);

export default function ServiceAnalyticsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/service-analytics/stats", {
        credentials: "include",
      });

      const json = await res.json();
      setStats(json);
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8 flex items-center justify-center">
        <div className="bg-white border border-slate-200 rounded-2xl px-8 py-6 text-sm font-semibold text-slate-600 shadow-2xs">
          Loading analytics...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Service Metrics
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Service <span className="text-[#2563EB]">Analytics</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Track service request volume, pending items, and invoice payment status.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Total Requests:</span>
            <span>{stats?.totalRequests ?? 0}</span>
          </div>
        </div>

        {/* CHARTS GRID */}
        <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-2xs border border-slate-200 space-y-4">
            <h2 className="text-lg font-extrabold text-[#0A1628] m-0">
              Request Overview
            </h2>
            <Bar
              data={{
                labels: ["Total Requests", "Pending Requests"],
                datasets: [
                  {
                    label: "Requests",
                    data: [stats.totalRequests, stats.pendingRequests],
                    backgroundColor: ["#2563EB", "#0A1628"],
                    borderRadius: 8,
                  },
                ],
              }}
            />
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-2xs border border-slate-200 space-y-4">
            <h2 className="text-lg font-extrabold text-[#0A1628] m-0">
              Invoice Payments
            </h2>
            <Doughnut
              data={{
                labels: ["Paid", "Unpaid"],
                datasets: [
                  {
                    data: [
                      stats.paidInvoices,
                      stats.totalRequests - stats.paidInvoices,
                    ],
                    backgroundColor: ["#10b981", "#ef4444"],
                  },
                ],
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}