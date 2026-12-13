"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface ServiceRequest {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  serviceType: string;
  description: string;
  preferredDate: string | null;
  location: string;
  status: string;
  created_at: string;
}

export default function AdminServiceRequestView() {
  const { id } = useParams() as { id: string };

  const [loading, setLoading] = useState(true);
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/service-request/get?id=${id}`, {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });

        const contentType = res.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
          setError("Invalid server response. Check admin authentication.");
          return;
        }

        const json = await res.json();

        if (!res.ok) {
          setError(json.error || "Request not found");
          return;
        }

        setRequest(json.data);
      } catch (e) {
        console.error("Fetch error:", e);
        setError("Network error");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8 flex items-center justify-center">
        <div className="bg-white border border-slate-200 rounded-2xl px-8 py-6 text-sm font-semibold text-slate-600 shadow-2xs">
          Loading service request...
        </div>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8 flex items-center justify-center">
        <div className="bg-white border border-red-200 rounded-2xl px-8 py-6 text-sm font-bold text-red-700 shadow-2xs">
          {error || "Request not found"}
        </div>
      </div>
    );
  }

  const normalizedStatus = request.status.toLowerCase();
  const statusBadgeClass =
    normalizedStatus === "pending"
      ? "bg-amber-50 text-amber-800 border-amber-200"
      : normalizedStatus === "completed" || normalizedStatus === "paid"
      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
      : "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Support Administration
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Service Request <span className="text-[#2563EB]">Details</span>
            </h1>
            <p className="text-xs font-mono text-slate-500 mt-1 m-0">
              Request ID: {request.id}
            </p>
          </div>

          <span
            className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-bold border self-start sm:self-auto ${statusBadgeClass}`}
          >
            {request.status.toUpperCase()}
          </span>
        </div>

        {/* BODY */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-6">
          {/* COMPANY INFO */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2 text-sm text-slate-700">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 m-0">
              Company Info
            </h2>
            <p className="m-0">
              <strong className="text-[#0A1628]">Company:</strong>{" "}
              {request.companyName}
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Contact:</strong>{" "}
              {request.contactName}
            </p>
            <p className="m-0 break-all">
              <strong className="text-[#0A1628]">Email:</strong>{" "}
              {request.email}
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Phone:</strong>{" "}
              {request.phone}
            </p>
          </div>

          {/* SERVICE DETAILS */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-2 text-sm text-slate-700">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 m-0">
              Service Details
            </h2>
            <p className="m-0">
              <strong className="text-[#0A1628]">Type:</strong>{" "}
              {request.serviceType}
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Description:</strong>{" "}
              {request.description}
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Preferred Date:</strong>{" "}
              {request.preferredDate
                ? new Date(request.preferredDate).toLocaleDateString()
                : "Not specified"}
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">Location:</strong>{" "}
              {request.location}
            </p>
          </div>

          {/* ACTION BUTTONS */}
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={`/admin/service-requests/${id}/proforma`}
              className="bg-[#0A1628] text-white px-6 py-3 rounded-full text-xs font-bold shadow-2xs hover:bg-slate-800 transition"
            >
              Generate Proforma Invoice
            </a>

            <a
              href={`/admin/service-requests/${id}/invoice`}
              className="bg-[#2563EB] text-white px-6 py-3 rounded-full text-xs font-bold shadow-2xs hover:bg-blue-700 transition"
            >
              Generate Final Invoice
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}