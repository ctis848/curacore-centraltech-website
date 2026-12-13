"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FiPlus, FiTrash2 } from "react-icons/fi";

export default function ProformaCreatePage() {
  const { id } = useParams() as { id: string };

  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [items, setItems] = useState<any[]>([
    { name: "", qty: 1, amount: 0 },
  ]);

  const VAT_RATE = 0.075;

  const subtotal = items.reduce((sum, i) => sum + i.qty * i.amount, 0);
  const vat = subtotal * VAT_RATE;
  const total = subtotal + vat;

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`/api/service-request/get?id=${id}`, {
          credentials: "include",
        });

        const contentType = res.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
          setError("Invalid server response. Check admin authentication.");
          return;
        }

        const json = await res.json();

        if (!res.ok) {
          setError(json.error || "Unable to load service request");
          return;
        }

        setRequest(json.data);
      } catch (e) {
        console.error("Fetch error:", e);
        setError("Network error while loading request");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const updateItem = (index: number, key: string, value: any) => {
    const updated = [...items];
    updated[index][key] = value;
    setItems(updated);
  };

  const addItem = () => {
    setItems([...items, { name: "", qty: 1, amount: 0 }]);
  };

  const removeItem = (index: number) => {
    const updated = items.filter((_, i) => i !== index);
    setItems(updated);
  };

  const submitProforma = async () => {
    if (items.some((i) => !i.name || i.amount <= 0)) {
      alert("Please fill all item fields correctly.");
      return;
    }

    const res = await fetch("/api/service-request/proforma/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        requestId: id,
        items,
        subtotal,
        vat,
        total,
      }),
    });

    const contentType = res.headers.get("content-type");
    if (!contentType?.includes("application/json")) {
      alert("Invalid server response");
      return;
    }

    const json = await res.json();

    if (res.ok) {
      alert("Proforma Invoice Sent Successfully");
      window.location.href = `/admin/service-requests/${id}`;
    } else {
      alert(json.error || "Error creating proforma");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8 flex items-center justify-center">
        <div className="bg-white border border-slate-200 rounded-2xl px-8 py-6 text-sm font-semibold text-slate-600 shadow-2xs">
          Loading...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8 flex items-center justify-center">
        <div className="bg-white border border-red-200 rounded-2xl px-8 py-6 text-sm font-bold text-red-700 shadow-2xs">
          {error}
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
              Create Proforma <span className="text-[#2563EB]">Invoice</span>
            </h1>
            <p className="text-sm font-semibold text-slate-600 mt-1 m-0">
              {request?.companyName}
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-xs font-bold text-[#2563EB] self-start sm:self-auto">
            <span>Items:</span>
            <span>{items.length}</span>
          </div>
        </div>

        {/* BODY */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs space-y-6">
          {/* ITEM LIST */}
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
          </div>

          {/* ADD ITEM BUTTON */}
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-2 bg-[#0A1628] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-2xs hover:bg-slate-800 transition"
          >
            <FiPlus size={16} /> Add Item
          </button>

          {/* TOTALS */}
          <div className="bg-slate-50 p-5 sm:p-6 rounded-2xl shadow-2xs border border-slate-200 space-y-2 text-sm text-slate-700">
            <p className="m-0">
              <strong className="text-[#0A1628]">Subtotal:</strong> ₦
              {subtotal.toLocaleString()}
            </p>
            <p className="m-0">
              <strong className="text-[#0A1628]">VAT (7.5%):</strong> ₦
              {vat.toLocaleString()}
            </p>
            <p className="text-2xl font-extrabold text-[#0A1628] pt-1 m-0">
              Total:{" "}
              <span className="text-[#2563EB]">₦{total.toLocaleString()}</span>
            </p>
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="button"
            onClick={submitProforma}
            className="w-full bg-[#2563EB] hover:bg-blue-700 text-white py-3.5 px-6 rounded-full text-sm font-bold shadow-2xs transition"
          >
            Send Proforma Invoice
          </button>
        </div>
      </div>
    </div>
  );
}