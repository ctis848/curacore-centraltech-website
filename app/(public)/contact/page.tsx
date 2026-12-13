"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);

  function validate() {
    const e: any = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid email address";
    if (!form.message.trim()) e.message = "Message is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: any) {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    const body = new FormData();
    body.append("name", form.name);
    body.append("email", form.email);
    body.append("message", form.message);
    if (file) body.append("file", file);

    const res = await fetch("/api/contact", {
      method: "POST",
      body,
    });

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.error || "Server error");
      setLoading(false);
      return;
    }

    toast.success("Message sent successfully");
    window.location.href = "/contact/success";
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] pt-24 pb-20 px-4 sm:px-6">
      {/* Header Section */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-3xl mx-auto text-center mb-10 space-y-3"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white border border-slate-200 text-[#2563EB] text-xs font-bold uppercase tracking-wider shadow-2xs">
          <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
          CentralCore Support &amp; Inquiries
        </div>

        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#0A1628] m-0">
          Contact <span className="text-[#2563EB]">CentralCore</span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed m-0">
          We&apos;re here to support your healthcare and technology
          transformation. Reach out and our team will respond promptly.
        </p>
      </motion.div>

      {/* Form Container */}
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl mx-auto bg-white shadow-2xs p-6 sm:p-10 rounded-3xl border border-slate-200 space-y-6"
      >
        {/* Name */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Full Name *
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={`w-full px-4 py-3 text-sm rounded-xl border transition outline-none bg-white text-[#0A1628] ${
              errors.name
                ? "border-red-500 focus:ring-2 focus:ring-red-200"
                : "border-slate-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            }`}
            placeholder="Enter your full name"
          />
          {errors.name && (
            <p className="text-red-600 text-xs font-bold mt-1 m-0">
              {errors.name}
            </p>
          )}
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Email Address *
          </label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className={`w-full px-4 py-3 text-sm rounded-xl border transition outline-none bg-white text-[#0A1628] ${
              errors.email
                ? "border-red-500 focus:ring-2 focus:ring-red-200"
                : "border-slate-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            }`}
            placeholder="Enter your email address"
          />
          {errors.email && (
            <p className="text-red-600 text-xs font-bold mt-1 m-0">
              {errors.email}
            </p>
          )}
        </div>

        {/* Message */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Message *
          </label>
          <textarea
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className={`w-full px-4 py-3 text-sm rounded-xl border h-36 transition outline-none resize-none bg-white text-[#0A1628] ${
              errors.message
                ? "border-red-500 focus:ring-2 focus:ring-red-200"
                : "border-slate-300 focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            }`}
            placeholder="Write your message here..."
          />
          {errors.message && (
            <p className="text-red-600 text-xs font-bold mt-1 m-0">
              {errors.message}
            </p>
          )}
        </div>

        {/* Attachment */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Attachment (optional)
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#0A1628] file:text-white hover:file:bg-slate-800 cursor-pointer"
            />
            {file && (
              <span className="text-xs text-[#2563EB] font-bold">
                {file.name}
              </span>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <motion.button
          type="submit"
          whileTap={{ scale: 0.98 }}
          disabled={loading}
          className="w-full py-3.5 px-6 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-sm shadow-2xs transition disabled:opacity-50"
        >
          {loading ? "Sending..." : "Send Message"}
        </motion.button>
      </motion.form>
    </div>
  );
}