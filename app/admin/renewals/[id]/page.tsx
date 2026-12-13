"use client";

import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import Toast from "@/components/Toast";

interface ReminderHistory {
  id: string;
  days_left: number;
  sent_at: string;
}

interface CompanyDetails {
  id: string;
  name: string;
  renewal_date: string | null;
  annual_amount: number;
  email: string;
  portal_password: string | null;
  created_at: string;
  daysLeft: number;
  renewalState: string;
  canSendReminder: boolean;
}

export default function RenewalDetailsPage() {
  const params = useParams() as { id: string };
  const id = params.id;

  const [company, setCompany] = useState<CompanyDetails | null>(null);
  const [history, setHistory] = useState<ReminderHistory[]>([]);
  const [loading, setLoading] = useState(true);

  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  const emailPreviewRef = useRef<HTMLDialogElement | null>(null);

  const showSuccess = (msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
  };

  // Load company details
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/admin/renewals/${id}`);
        const json = await res.json();

        if (json.success) {
          setCompany(json.company);
          setHistory(json.history || []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm text-slate-600 shadow-2xs">
          Loading…
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
        <div className="max-w-5xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-sm font-semibold text-slate-600 shadow-2xs">
          Company not found.
        </div>
      </div>
    );
  }

  // Send reminder
  const handleSendReminder = async () => {
    const res = await fetch("/api/admin/renewals/notify-company", {
      method: "POST",
      body: JSON.stringify({ id }),
    });
    const json = await res.json();
    showSuccess(json.message || "Reminder sent successfully");
  };

  // Export CSV
  const handleExport = () => {
    const rows = [
      ["Field", "Value"],
      ["Company", company.name],
      ["Annual Amount", company.annual_amount],
      ["Renewal Date", company.renewal_date ?? "Unknown"],
      ["Days Left", company.daysLeft],
      ["Status", company.renewalState],
      ["Email", company.email],
    ];

    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `${company.name}-renewal.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628]">
      <div className="p-6 sm:p-8 max-w-5xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Renewal Account
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              {company.name}
            </h1>
          </div>

          <span
            className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-bold border self-start sm:self-auto ${
              company.renewalState.includes("Expired")
                ? "bg-red-50 text-red-700 border-red-200"
                : company.renewalState.includes("3 days")
                ? "bg-red-50 text-red-700 border-red-200"
                : company.renewalState.includes("7 days")
                ? "bg-orange-50 text-orange-700 border-orange-200"
                : company.renewalState.includes("30 days")
                ? "bg-amber-50 text-amber-800 border-amber-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            {company.renewalState}
          </span>
        </div>

        {/* DETAILS CARD */}
        <div className="bg-white shadow-2xs rounded-3xl p-6 sm:p-8 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Annual Amount
            </p>
            <p className="text-lg font-extrabold text-[#0A1628] mt-1 m-0">
              ₦{Number(company.annual_amount).toLocaleString()}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Renewal Date
            </p>
            <p className="text-lg font-extrabold text-[#0A1628] mt-1 m-0">
              {company.renewal_date
                ? new Date(company.renewal_date).toLocaleDateString()
                : "Unknown"}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Days Left
            </p>
            <p className="text-lg font-extrabold text-[#2563EB] mt-1 m-0">
              {company.daysLeft}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Email
            </p>
            <p className="text-sm font-bold text-[#0A1628] mt-1 break-all m-0">
              {company.email}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:col-span-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 m-0">
              Portal Password
            </p>
            <p className="text-sm font-mono font-semibold text-slate-800 mt-1 m-0">
              {company.portal_password || "******"}
            </p>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => emailPreviewRef.current?.showModal()}
            className="px-5 py-2.5 bg-[#0A1628] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-slate-800 transition"
          >
            Preview Email
          </button>

          {company.canSendReminder && (
            <button
              type="button"
              onClick={handleSendReminder}
              className="px-5 py-2.5 bg-[#2563EB] text-white text-xs font-bold rounded-full shadow-2xs hover:bg-blue-700 transition"
            >
              Send Reminder
            </button>
          )}

          <button
            type="button"
            onClick={handleExport}
            className="px-5 py-2.5 bg-white border border-slate-300 text-[#0A1628] text-xs font-bold rounded-full shadow-2xs hover:bg-slate-100 transition"
          >
            Export CSV
          </button>
        </div>

        {/* REMINDER HISTORY */}
        <div className="bg-white shadow-2xs rounded-3xl p-6 sm:p-8 border border-slate-200">
          <h2 className="text-xl font-extrabold text-[#0A1628] mb-4 m-0">
            Reminder History
          </h2>

          {history.length === 0 ? (
            <p className="text-sm text-slate-600 m-0">
              No reminders sent yet.
            </p>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-2xl">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 text-xs uppercase tracking-wider">
                    <th className="px-4 py-3.5 font-bold">Days Left</th>
                    <th className="px-4 py-3.5 font-bold">Sent At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {history.map((h) => (
                    <tr
                      key={h.id}
                      className="hover:bg-slate-50/80 transition"
                    >
                      <td className="px-4 py-3.5 font-bold text-[#0A1628]">
                        {h.days_left}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">
                        {new Date(h.sent_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* EMAIL PREVIEW MODAL */}
        <dialog
          ref={emailPreviewRef}
          className="rounded-3xl p-6 sm:p-8 shadow-2xl max-w-lg w-full border border-slate-200 bg-white text-[#0A1628] backdrop:bg-slate-900/40"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold uppercase tracking-wider mb-2">
            Notification Preview
          </div>
          <h2 className="text-2xl font-extrabold text-[#0A1628] mb-4 m-0">
            Email Preview
          </h2>

          <div className="space-y-3 text-sm leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <p className="m-0">Hello {company.name},</p>

            <p className="m-0">
              Your subscription will expire in{" "}
              <strong className="text-[#0A1628]">{company.daysLeft} days</strong>.
            </p>

            <p className="m-0">
              Please renew to avoid service interruption.
            </p>
          </div>

          <button
            type="button"
            onClick={() => emailPreviewRef.current?.close()}
            className="mt-6 px-5 py-2.5 bg-[#0A1628] text-white text-xs font-bold rounded-full hover:bg-slate-800 transition"
          >
            Close
          </button>
        </dialog>

        {/* TOAST */}
        <Toast
          message={toastMessage}
          show={showToast}
          onClose={() => setShowToast(false)}
        />
      </div>
    </div>
  );
}