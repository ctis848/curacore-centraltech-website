"use client";

import { useState } from "react";

export default function ServiceRequestPage() {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    email: "",
    phone: "",
    serviceType: "",
    description: "",
    preferredDate: "",
    location: "",
  });

  const update = (key: string, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function submitRequest() {
    if (loading) return;

    // Basic validation
    if (
      !form.companyName ||
      !form.contactName ||
      !form.email ||
      !form.phone ||
      !form.serviceType ||
      !form.description ||
      !form.location
    ) {
      alert("Please fill all required fields");
      return;
    }

    try {
      setLoading(true);

      const res = await fetch("/api/service-request/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const json = await res.json();

      if (!res.ok) {
        alert(json.error || "Unable to submit request");
        setLoading(false);
        return;
      }

      window.location.href = "/service-request/success";
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
            CentralCore Field Support
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
            On‑Site Service <span className="text-[#2563EB]">Request</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-600 m-0">
            Request installation, troubleshooting, upgrade, or on‑site support
          </p>
        </div>

        {/* FORM BODY */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-5">
          {/* Company Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Company / Hospital Name *
            </label>
            <input
              type="text"
              value={form.companyName}
              onChange={(e) => update("companyName", e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Enter company name"
            />
          </div>

          {/* Contact Person */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Contact Person *
            </label>
            <input
              type="text"
              value={form.contactName}
              onChange={(e) => update("contactName", e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Enter contact name"
            />
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Email Address *
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Enter email"
            />
          </div>

          {/* Phone */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Phone Number *
            </label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Enter phone number"
            />
          </div>

          {/* Service Type */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Service Type *
            </label>
            <select
              value={form.serviceType}
              onChange={(e) => update("serviceType", e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            >
              <option value="">Select service type</option>
              <option value="Installation">Installation</option>
              <option value="Troubleshooting">Troubleshooting</option>
              <option value="Training">Training</option>
              <option value="Upgrade">Upgrade</option>
              <option value="Data Migration">Data Migration</option>
              <option value="Network Setup">Network Setup</option>
            </select>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Description of Issue / Request *
            </label>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl h-36 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Describe the issue or service needed"
            />
          </div>

          {/* Preferred Date */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Preferred Date (optional)
            </label>
            <input
              type="date"
              value={form.preferredDate}
              onChange={(e) => update("preferredDate", e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
            />
          </div>

          {/* Location */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Service Location *
            </label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => update("location", e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-300 bg-white text-[#0A1628] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              placeholder="Enter full address"
            />
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="button"
            onClick={submitRequest}
            disabled={loading}
            className={`w-full py-3.5 px-6 text-sm font-bold rounded-full text-white transition shadow-2xs ${
              loading
                ? "bg-slate-400 cursor-not-allowed"
                : "bg-[#2563EB] hover:bg-blue-700"
            }`}
          >
            {loading ? "Submitting..." : "Submit Service Request"}
          </button>
        </div>
      </div>
    </div>
  );
}