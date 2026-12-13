"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import type { TicketRow, TicketReplyRow, TicketCategory } from "@/types/admin";

interface PageProps {
  params: { id: string };
}

export default function TicketDetails({ params }: PageProps) {
  const supabase = supabaseBrowser();
  const [ticket, setTicket] = useState<TicketRow | null>(null);
  const [replies, setReplies] = useState<TicketReplyRow[]>([]);
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(true);
  const id = params.id;

  useEffect(() => {
    loadTicket();
    loadReplies();
    const unsubscribe = subscribeRealtime();
    return unsubscribe;
  }, [id]);

  async function loadTicket() {
    const { data } = await supabase
      .from("Ticket")
      .select("*")
      .eq("id", id)
      .single();

    setTicket(data);
    setLoading(false);
  }

  async function loadReplies() {
    const { data } = await supabase
      .from("TicketReply")
      .select("*")
      .eq("ticketId", id)
      .order("createdAt", { ascending: true });

    setReplies(data || []);
  }

  function subscribeRealtime() {
    const channel = supabase
      .channel(`ticket-${id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "TicketReply",
          filter: `ticketId=eq.${id}`,
        },
        (payload) => {
          setReplies((prev) => [...prev, payload.new as TicketReplyRow]);
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "Ticket",
          filter: `id=eq.${id}`,
        },
        (payload) => {
          setTicket(payload.new as TicketRow);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  async function sendReply() {
    if (!reply.trim()) return;

    const res = await fetch(`/api/admin/support/${id}/reply`, {
      method: "POST",
      body: JSON.stringify({ reply }),
    });

    const json = await res.json();
    alert(json.message);
    setReply("");
  }

  async function closeTicket() {
    const res = await fetch(`/api/admin/support/${id}/close`, {
      method: "POST",
    });

    const json = await res.json();
    alert(json.message);
  }

  async function setPriority(priority: "LOW" | "MEDIUM" | "HIGH") {
    const res = await fetch(`/api/admin/support/${id}/priority`, {
      method: "POST",
      body: JSON.stringify({ priority }),
    });

    const json = await res.json();
    alert(json.message);
  }

  async function setCategory(category: TicketCategory) {
    const res = await fetch(`/api/admin/support/${id}/category`, {
      method: "POST",
      body: JSON.stringify({ category }),
    });

    const json = await res.json();
    alert(json.message);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading...
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm font-semibold text-slate-600 shadow-2xs">
          Ticket not found.
        </div>
      </div>
    );
  }

  const statusBadgeClass =
    ticket.status?.toUpperCase() === "OPEN"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : ticket.status?.toUpperCase() === "PENDING"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Support Desk
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Support <span className="text-[#2563EB]">Ticket</span>
            </h1>
            <p className="text-xs font-mono text-slate-500 mt-1 m-0">
              Ticket ID: {ticket.id}
            </p>
          </div>

          <span
            className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-bold border self-start sm:self-auto ${statusBadgeClass}`}
          >
            {ticket.status}
          </span>
        </div>

        {/* TICKET SUMMARY */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-3 text-sm text-slate-700">
          <p className="m-0">
            <strong className="text-[#0A1628]">Subject:</strong> {ticket.subject}
          </p>
          <p className="m-0">
            <strong className="text-[#0A1628]">Message:</strong> {ticket.message}
          </p>
          <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-3 text-xs">
            <span className="px-3 py-1 rounded-full bg-slate-100 text-[#0A1628] font-bold">
              Status: {ticket.status}
            </span>
            <span className="px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 font-bold">
              Priority: {ticket.priority}
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 font-bold">
              Category: {ticket.category}
            </span>
          </div>
        </div>

        {/* PRIORITY & CATEGORY CONTROLS */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-2xs space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Priority
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPriority("LOW")}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#0A1628] border border-slate-300 rounded-full text-xs font-bold transition"
              >
                Low
              </button>
              <button
                type="button"
                onClick={() => setPriority("MEDIUM")}
                className="px-4 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-full text-xs font-bold transition"
              >
                Medium
              </button>
              <button
                type="button"
                onClick={() => setPriority("HIGH")}
                className="px-4 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-full text-xs font-bold transition"
              >
                High
              </button>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Category
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCategory("GENERAL")}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-[#0A1628] border border-slate-300 rounded-full text-xs font-bold transition"
              >
                General
              </button>
              <button
                type="button"
                onClick={() => setCategory("BILLING")}
                className="px-4 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-full text-xs font-bold transition"
              >
                Billing
              </button>
              <button
                type="button"
                onClick={() => setCategory("TECHNICAL")}
                className="px-4 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#2563EB] border border-blue-200 rounded-full text-xs font-bold transition"
              >
                Technical
              </button>
              <button
                type="button"
                onClick={() => setCategory("LICENSING")}
                className="px-4 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-full text-xs font-bold transition"
              >
                Licensing
              </button>
            </div>
          </div>
        </div>

        {/* CONVERSATION & REPLY */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xs space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
            Conversation
          </h2>

          <div className="space-y-2.5 mb-4">
            {replies.length === 0 ? (
              <p className="text-sm text-slate-500 m-0">No replies yet.</p>
            ) : (
              replies.map((r) => (
                <div
                  key={r.id}
                  className={`p-4 rounded-2xl border text-sm ${
                    r.isFromAdmin
                      ? "bg-slate-50 border-slate-200 text-[#0A1628]"
                      : "bg-blue-50/60 border-blue-200 text-[#0A1628]"
                  }`}
                >
                  <p className="text-xs font-bold text-slate-600 m-0">
                    {r.isFromAdmin ? "Admin" : "User"} —{" "}
                    {new Date(r.createdAt).toLocaleString()}
                  </p>
                  <p className="mt-1.5 text-sm text-slate-800 m-0">
                    {r.message}
                  </p>
                </div>
              ))
            )}
          </div>

          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={4}
            className="w-full border border-slate-300 bg-white text-[#0A1628] rounded-xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            placeholder="Write a reply..."
          />

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={sendReply}
              className="px-6 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-full text-xs font-bold shadow-2xs transition"
            >
              Send Reply
            </button>

            {ticket.status !== "CLOSED" && (
              <button
                type="button"
                onClick={closeTicket}
                className="px-6 py-2.5 bg-[#0A1628] hover:bg-slate-800 text-white rounded-full text-xs font-bold shadow-2xs transition"
              >
                Close Ticket
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}