"use client";

import { useEffect, useState } from "react";

interface TrafficMetrics {
  pageViews: string;
  uniqueVisitors: string;
  avgDuration: string;
  activeNow: string;
}

const DEFAULT_METRICS: TrafficMetrics = {
  pageViews: "—",
  uniqueVisitors: "—",
  avgDuration: "—",
  activeNow: "—",
};

export default function TrafficStatsStrip() {
  const [metrics, setMetrics] = useState<TrafficMetrics>(DEFAULT_METRICS);

  useEffect(() => {
    let active = true;

    async function loadTraffic() {
      try {
        const res = await fetch("/api/analytics/traffic", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setMetrics({
            pageViews: String(data.pageViews ?? "0"),
            uniqueVisitors: String(data.uniqueVisitors ?? "0"),
            avgDuration: String(data.avgDuration ?? "0m"),
            activeNow: String(data.activeNow ?? "0"),
          });
        }
      } catch {
        // Keep fallback values on network error
      }
    }

    loadTraffic();
    return () => {
      active = false;
    };
  }, []);

  const items = [
    { value: metrics.pageViews, label: "Total page views" },
    { value: metrics.uniqueVisitors, label: "Unique visitors" },
    { value: metrics.avgDuration, label: "Avg. visit duration" },
    { value: metrics.activeNow, label: "Active visitors now" },
  ];

  return (
    <section className="w-full bg-slate-50 border-y border-slate-200 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 text-center">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="py-4 lg:py-2 px-4 flex flex-col items-center justify-center"
          >
            <span className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A1628]">
              {item.value}
            </span>
            <span className="mt-1 text-xs sm:text-sm font-medium text-slate-500">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}