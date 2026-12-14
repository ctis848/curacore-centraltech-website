"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_EXCHANGE_RATE_NGN_PER_USD,
  type LicenseTierPrice,
} from "@/app/api/admin/pricing/route";

export default function AdminPricingPage() {
  const [tiers, setTiers] = useState<LicenseTierPrice[]>([]);
  const [exchangeRate, setExchangeRate] = useState<number>(
    DEFAULT_EXCHANGE_RATE_NGN_PER_USD
  );
  const [autoConvertOnUsdChange, setAutoConvertOnUsdChange] =
    useState<boolean>(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;

    async function loadTiers() {
      try {
        const res = await fetch("/api/admin/pricing", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;
        if (Array.isArray(data.tiers)) {
          setTiers(data.tiers);
        }
        if (typeof data.exchangeRate === "number" && data.exchangeRate > 0) {
          setExchangeRate(data.exchangeRate);
        }
      } catch {
        if (active) {
          setStatusMsg({
            type: "error",
            text: "Could not load current license prices.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadTiers();
    return () => {
      active = false;
    };
  }, []);

  function updateTier(
    index: number,
    field: keyof LicenseTierPrice,
    value: string | number
  ) {
    setTiers((prev) =>
      prev.map((tier, idx) => {
        if (idx !== index) return tier;

        if (field === "monthlyUsd") {
          const usdVal = Math.max(0, Number(value) || 0);
          const nextNgn = autoConvertOnUsdChange
            ? Math.round(usdVal * Math.max(1, exchangeRate))
            : tier.monthlyNgn;
          return {
            ...tier,
            monthlyUsd: usdVal,
            monthlyNgn: nextNgn,
          };
        }

        return {
          ...tier,
          [field]: value,
        };
      })
    );
  }

  function handleExchangeRateChange(nextRateRaw: number) {
    const cleanRate = Math.max(1, Number(nextRateRaw) || 1);
    setExchangeRate(cleanRate);

    if (autoConvertOnUsdChange) {
      setTiers((prev) =>
        prev.map((tier) => ({
          ...tier,
          monthlyNgn: Math.round(tier.monthlyUsd * cleanRate),
        }))
      );
    }
  }

  function recalculateAllNgnFromUsd() {
    const cleanRate = Math.max(1, Number(exchangeRate) || 1);
    setTiers((prev) =>
      prev.map((tier) => ({
        ...tier,
        monthlyNgn: Math.round(tier.monthlyUsd * cleanRate),
      }))
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);

    try {
      const res = await fetch("/api/admin/pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tiers,
          exchangeRate,
          autoConvertFromUsd: autoConvertOnUsdChange,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatusMsg({
          type: "error",
          text: data.error || "Failed to update prices.",
        });
        return;
      }

      if (Array.isArray(data.tiers)) {
        setTiers(data.tiers);
      }

      setStatusMsg({
        type: "success",
        text: data.note
          ? `License prices updated. (${data.note})`
          : "License prices and exchange-rate conversion saved successfully.",
      });
    } catch {
      setStatusMsg({
        type: "error",
        text: "Network error while saving prices.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] p-6 sm:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header Card */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-2xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              CentralCore Pricing Control
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0A1628] mt-2 m-0">
              License <span className="text-[#2563EB]">Pricing</span>
            </h1>
            <p className="text-sm text-slate-600 mt-1 m-0">
              Changing USD rates automatically recalculates NGN prices using the
              configured exchange rate before saving.
            </p>
          </div>
        </div>

        {/* Exchange Rate Bar */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                Exchange Rate (₦ per $1)
              </label>
              <input
                type="number"
                min={1}
                step="any"
                value={exchangeRate}
                onChange={(e) => handleExchangeRateChange(Number(e.target.value))}
                className="w-44 px-3.5 py-2.5 text-sm font-bold border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer pb-2.5">
              <input
                type="checkbox"
                checked={autoConvertOnUsdChange}
                onChange={(e) => setAutoConvertOnUsdChange(e.target.checked)}
                className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>Auto-convert NGN when USD changes</span>
            </label>
          </div>

          <button
            type="button"
            onClick={recalculateAllNgnFromUsd}
            className="px-5 py-2.5 rounded-full border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#0A1628] transition cursor-pointer self-start md:self-auto"
          >
            Recalculate All NGN from USD
          </button>
        </div>

        {statusMsg && (
          <div
            className={`p-4 rounded-2xl border text-xs sm:text-sm font-bold ${
              statusMsg.type === "success"
                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
          >
            {statusMsg.text}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center text-sm font-semibold text-slate-500">
            Loading license pricing...
          </div>
        ) : (
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {tiers.map((tier, idx) => {
                const yearlyNgn = Math.round(
                  tier.monthlyNgn * 12 * (1 - tier.yearlyDiscountPercent / 100)
                );
                const yearlyUsd = Number(
                  (
                    tier.monthlyUsd *
                    12 *
                    (1 - tier.yearlyDiscountPercent / 100)
                  ).toFixed(2)
                );

                return (
                  <div
                    key={tier.id}
                    className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold uppercase tracking-wider">
                          {tier.id}
                        </span>
                        <span className="text-xs font-bold text-slate-500">
                          {tier.yearlyDiscountPercent}% yearly off
                        </span>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                          Plan Name
                        </label>
                        <input
                          type="text"
                          value={tier.name}
                          onChange={(e) =>
                            updateTier(idx, "name", e.target.value)
                          }
                          className="w-full px-3.5 py-2.5 text-sm font-semibold border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                          required
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                            Monthly ($)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={tier.monthlyUsd}
                            onChange={(e) =>
                              updateTier(
                                idx,
                                "monthlyUsd",
                                Number(e.target.value)
                              )
                            }
                            className="w-full px-3.5 py-2.5 text-sm font-bold border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                            required
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                            Monthly (₦)
                          </label>
                          <input
                            type="number"
                            min={0}
                            step="any"
                            value={tier.monthlyNgn}
                            onChange={(e) =>
                              updateTier(
                                idx,
                                "monthlyNgn",
                                Number(e.target.value)
                              )
                            }
                            className="w-full px-3.5 py-2.5 text-sm font-bold border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                          Yearly Discount (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={80}
                          value={tier.yearlyDiscountPercent}
                          onChange={(e) =>
                            updateTier(
                              idx,
                              "yearlyDiscountPercent",
                              Number(e.target.value)
                            )
                          }
                          className="w-full px-3.5 py-2.5 text-sm font-bold border border-slate-300 rounded-xl bg-white text-[#0A1628] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                          required
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                          Plan Summary
                        </label>
                        <textarea
                          rows={2}
                          value={tier.description}
                          onChange={(e) =>
                            updateTier(idx, "description", e.target.value)
                          }
                          className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-xl bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        />
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                      <p className="m-0">
                        <strong className="text-[#0A1628]">Yearly NGN:</strong>{" "}
                        ₦{yearlyNgn.toLocaleString()}
                      </p>
                      <p className="m-0">
                        <strong className="text-[#0A1628]">Yearly USD:</strong> $
                        {yearlyUsd.toLocaleString()}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className={`px-8 py-3.5 rounded-full text-sm font-bold text-white shadow-2xs transition cursor-pointer ${
                  saving
                    ? "bg-slate-400 cursor-not-allowed"
                    : "bg-[#0A1628] hover:bg-[#2563EB]"
                }`}
              >
                {saving ? "Saving Prices..." : "Save License Prices"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}