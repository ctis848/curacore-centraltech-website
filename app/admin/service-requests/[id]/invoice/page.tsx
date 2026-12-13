"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FiPlus, FiTrash2 } from "react-icons/fi";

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
}

interface InvoiceItem {
  name: string;
  qty: number;
  amount: number;
}

const VAT_RATE = 0.075;

export default function FinalInvoicePage() {
  const { id } = useParams() as { id: string };

  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [items, setItems] = useState<InvoiceItem[]>([
    { name: "", qty: 1, amount: 0 },
  ]);

  const [paid, setPaid] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const subtotal = items.reduce((sum, i) => sum + i.qty * i.amount, 0);
  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/service-request/get?id=${id}`, {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });

        const contentType = res.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
          setError("Invalid server response");
          return;
        }

        const json = await res.json();

        if (!res.ok) {
          setError(json.error || "Request not found");
          return;
        }

        setRequest(json.data);
        if (json.data.status === "paid") setPaid(true);
      } catch (e) {
        console.error("Fetch error:", e);
        setError("Network error");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const updateItem = <K extends keyof InvoiceItem>(
    index: number,
    key: K,
    value: InvoiceItem[K]
  ) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [key]: value } : item))
    );
  };

  const addItem = () => {
    setItems((prev) => [...prev, { name: "", qty: 1, amount: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const submitInvoice = async () => {
    if (!request) return;

    if (items.length === 0 || items.some((i) => !i.name || i.amount <= 0)) {
      alert("Please add valid invoice items.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch("/api/service-request/invoice/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestId: id,
          items,
          subtotal,
          vat,
          total,
          paid,
          companyName: request.companyName,
          contactName: request.contactName,
          email: request.email,
          phone: request.phone,
          serviceType: request.serviceType,
          description: request.description,
          location: request.location,
        }),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType?.includes("application/json")) {
        alert("Invalid server response");
        return;
      }

      const json = await res.json();

      if (res.ok) {
        alert("Final Invoice Saved Successfully");
        window.location.href = `/admin/service-requests/${id}/invoice`;
      } else {
        alert(json.error || "Error creating invoice");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8 flex items-center justify-center">
        <div className="bg-white border border-slate-200 rounded-2xl px-8 py-6 text-sm font-semibold text-slate-600 shadow-2xs">
          Loading invoice builder...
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

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* HEADER */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Service Billing
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              Final Invoice <span className="text-[#2563EB]">Builder</span>
            </h1>
            <p className="text-sm font-semibold text-slate-600 mt-1 m-0">
              {request.companyName}
            </p>
          </div>

          <span
            className={`inline-block px-3.5 py-1.5 rounded-full text-xs font-bold border self-start sm:self-auto ${
              paid
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            {paid ? "PAID" : "UNPAID"}
          </span>
        </div>

        {/* BODY */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-8 text-slate-800">
          {/* REQUEST SUMMARY */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700">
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
            <p className="m-0">
              <strong className="text-[#0A1628]">Service Type:</strong>{" "}
              {request.serviceType}
            </p>
            <p className="m-0 sm:col-span-2">
              <strong className="text-[#0A1628]">Location:</strong>{" "}
              {request.location}
            </p>
          </div>

          {/* ITEMS */}
          <div className="space-y-4">
            {items.map((item, index) => (
              <div
                key={index}
                className="bg-slate-50 p-5 sm:p-6 rounded-2xl shadow-2xs border border-slate-200 space-y-4"
              >
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 m-0">
                    Item {index + 1}
                  </h3>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(index)}
                      aria-label={`Remove item ${index + 1}`}
                      className="p-1.5 rounded-full text-red-600 hover:bg-red-50 hover:text-red-800 transition"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  placeholder="Item name"
                  value={item.name}
                  onChange={(e) => updateItem(index, "name", e.target.value)}
                  className="w-full px-4 py-3 text-sm bg-white text-[#0A1628] rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    type="number"
                    placeholder="Qty"
                    value={item.qty}
                    onChange={(e) =>
                      updateItem(index, "qty", Number(e.target.value))
                    }
                    className="w-full px-4 py-3 text-sm bg-white text-[#0A1628] rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                  <input
                    type="number"
                    placeholder="Amount"
                    value={item.amount}
                    onChange={(e) =>
                      updateItem(index, "amount", Number(e.target.value))
                    }
                    className="sm:col-span-2 w-full px-4 py-3 text-sm bg-white text-[#0A1628] rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-2 bg-[#0A1628] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-2xs hover:bg-slate-800 transition"
            >
              <FiPlus size={16} /> Add Item
            </button>
          </div>

          {/* TOTALS + PAID TOGGLE */}
          <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl shadow-2xs border border-slate-200 space-y-2.5 text-sm">
            <p className="m-0 text-slate-700">
              <strong className="text-[#0A1628]">Subtotal:</strong> ₦
              {subtotal.toLocaleString()}
            </p>
            <p className="m-0 text-slate-700">
              <strong className="text-[#0A1628]">VAT (7.5%):</strong> ₦
              {vat.toLocaleString()}
            </p>
            <p className="text-2xl font-extrabold text-[#0A1628] pt-1 m-0">
              Total: <span className="text-[#2563EB]">₦{total.toLocaleString()}</span>
            </p>

            <label className="flex items-center gap-3 text-sm font-semibold text-slate-700 pt-3 cursor-pointer">
              <input
                type="checkbox"
                checked={paid}
                onChange={(e) => setPaid(e.target.checked)}
                className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>
                Mark as{" "}
                <span className="font-bold text-[#0A1628]">
                  {paid ? "PAID" : "UNPAID"}
                </span>
              </span>
            </label>
          </div>

          {/* ACTIONS */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={submitInvoice}
              disabled={submitting}
              className="flex-1 bg-[#2563EB] hover:bg-blue-700 text-white py-3.5 px-6 rounded-full text-sm font-bold shadow-2xs disabled:opacity-60 disabled:cursor-not-allowed transition"
            >
              {submitting ? "Saving Invoice..." : "Save Final Invoice"}
            </button>

            <a
              href={`/api/invoice/generate?id=${id}${paid ? "&paid=true" : ""}`}
              className="flex-1 bg-[#0A1628] hover:bg-slate-800 text-white py-3.5 px-6 rounded-full text-sm font-bold shadow-2xs transition text-center"
            >
              Download {paid ? "Receipt" : "Invoice"} PDF
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}