"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { FiSend } from "react-icons/fi";

export default function NewTicketPage() {
  const supabase = supabaseBrowser();

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState("MEDIUM");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const submitTicket = async () => {
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      if (!subject.trim() || !message.trim()) {
        setError("Subject and message are required.");
        setSaving(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("You must be logged in to submit a ticket.");
        setSaving(false);
        return;
      }

      const { error: insertError } = await supabase
        .from("SupportTicket")
        .insert({
          id: crypto.randomUUID(),
          userId: user.id,
          subject: subject.trim(),
          message: message.trim(),
          priority,
          status: "OPEN",
          createdAt: new Date().toISOString(),
        });

      if (insertError) {
        console.error("Insert error:", insertError);
        setError("Failed to submit ticket. Please try again.");
      } else {
        setSuccess(true);
        setSubject("");
        setMessage("");

        setTimeout(() => setSuccess(false), 2000);
      }
    } catch (err) {
      console.error("Unexpected ticket error:", err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8 flex justify-center">
      <div className="max-w-xl w-full space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Support Portal
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
            Create Support <span className="text-[#2563EB]">Ticket</span>
          </h1>
          <p className="text-sm text-slate-600 m-0">
            Our team will respond as soon as possible.
          </p>
        </div>

        {/* BODY */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-5">
          {/* ERROR */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-xs font-bold">
              {error}
            </div>
          )}

          {/* SUCCESS */}
          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 p-3.5 rounded-xl text-xs font-bold">
              Ticket submitted successfully.
            </div>
          )}

          {/* SUBJECT */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Subject *
            </label>
            <input
              className="w-full px-4 py-3 text-sm rounded-xl border border-slate-300 bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Short title for your issue"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              disabled={saving}
            />
          </div>

          {/* PRIORITY */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Priority *
            </label>
            <select
              className="w-full px-4 py-3 text-sm rounded-xl border border-slate-300 bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              disabled={saving}
            >
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>

          {/* MESSAGE */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Message *
            </label>
            <textarea
              className="w-full px-4 py-3 text-sm rounded-xl border border-slate-300 bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB] h-36"
              placeholder="Describe your issue in detail"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={saving}
            />
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="button"
            onClick={submitTicket}
            disabled={saving}
            className={`w-full py-3.5 px-6 text-sm font-bold rounded-full text-white flex items-center justify-center gap-2 transition shadow-2xs ${
              saving
                ? "bg-slate-400 cursor-not-allowed"
                : "bg-[#2563EB] hover:bg-blue-700"
            }`}
          >
            {saving ? (
              "Submitting…"
            ) : (
              <>
                Submit Ticket <FiSend size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}