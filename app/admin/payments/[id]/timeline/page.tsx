"use client";

import { useEffect, useState } from "react";

export type TimelineEvent = {
  id: string;
  payment_id: string;
  event_type: string;
  message: string | null;
  created_at: string;
};

export default function Page({ params }: { params: { id: string } }) {
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTimeline();
  }, [params.id]);

  async function loadTimeline() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/payments/${params.id}/timeline`);
      const json = await res.json();

      if (json.success) {
        setTimelineEvents(json.data as TimelineEvent[]);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="max-w-5xl mx-auto p-6 sm:p-8 space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Billing Activity
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2">
              Payment <span className="text-[#2563EB]">Timeline</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Payment ID: <span className="font-mono text-[#0A1628]">{params.id}</span>
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Events:</span>
            <span>{timelineEvents.length}</span>
          </div>
        </div>

        {/* LOADING & EMPTY STATES */}
        {loading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-600 shadow-2xs">
            Loading timeline events…
          </div>
        )}

        {!loading && timelineEvents.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-sm text-slate-500 shadow-2xs">
            No timeline events found for this payment.
          </div>
        )}

        {/* TIMELINE EVENTS */}
        {!loading && timelineEvents.length > 0 && (
          <div className="space-y-4">
            {timelineEvents.map((event) => (
              <div
                key={event.id}
                className="p-5 sm:p-6 bg-white rounded-2xl shadow-2xs border border-slate-200 border-l-4 border-l-[#2563EB] hover:border-blue-300 transition space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
                    {event.event_type}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {new Date(event.created_at).toLocaleString()}
                  </span>
                </div>

                <p className="text-sm text-slate-700 m-0 pt-1">
                  {event.message || "—"}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}