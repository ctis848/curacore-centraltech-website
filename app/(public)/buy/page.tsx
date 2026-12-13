"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";

type CurrencyCode = "NGN" | "USD";
type PlanCode = "starter" | "pro" | "enterprise";
type BillingCycle = "monthly" | "yearly";

const NGN_PER_USD = 1600;
const VAT_RATE = 0.075;
const YEARLY_DISCOUNT_RATE = 0.15; // 15% discount on 12-month billing
const BANK_NAME = "First Bank Nigeria";
const BANK_ACCOUNT_NUMBER = "2024739946";
const BANK_ACCOUNT_NAME = "Central Tech Information System Ltd";

function detectLocalCurrency(): CurrencyCode {
  if (typeof window === "undefined") return "NGN";

  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const locale = (navigator.language || "").toLowerCase();

    if (
      timeZone.toLowerCase().includes("lagos") ||
      timeZone.toLowerCase().includes("africa/") ||
      locale.endsWith("-ng") ||
      !locale.endsWith("-us")
    ) {
      return "NGN";
    }
    return "USD";
  } catch {
    return "NGN";
  }
}

export default function BuyLicensePage() {
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [plan, setPlan] = useState<PlanCode>("starter");
  const [quantity, setQuantity] = useState(1);

  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [orderInfo, setOrderInfo] = useState<{
    reference: string;
    message: string;
    updatedAt: string;
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copiedAccount, setCopiedAccount] = useState(false);

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState("");

  useEffect(() => {
    setCurrency(detectLocalCurrency());
  }, []);

  const planPricesUSD: Record<PlanCode, number> = {
    starter: 5,
    pro: 10,
    enterprise: 15,
  };

  const planMaxQuantity: Record<PlanCode, number> = {
    starter: 3,
    pro: 8,
    enterprise: 100,
  };

  const toActiveCurrency = (usdAmount: number): number => {
    if (currency === "NGN") {
      return Math.round(usdAmount * NGN_PER_USD);
    }
    return Number(usdAmount.toFixed(2));
  };

  const formatMoney = (amountInActiveCurrency: number): string => {
    if (currency === "NGN") {
      return `₦${Math.round(amountInActiveCurrency).toLocaleString("en-NG")}`;
    }
    return amountInActiveCurrency.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const roundMoney = (val: number): number =>
    currency === "NGN" ? Math.round(val) : Number(val.toFixed(2));

  const monthsCount = billingCycle === "yearly" ? 12 : 1;
  const unitPrice = toActiveCurrency(planPricesUSD[plan]);
  const effectiveMonthlyUnitPrice =
    billingCycle === "yearly"
      ? roundMoney(unitPrice * (1 - YEARLY_DISCOUNT_RATE))
      : unitPrice;

  const grossAmount = roundMoney(unitPrice * quantity * monthsCount);
  const yearlyDiscountAmount =
    billingCycle === "yearly"
      ? roundMoney(grossAmount * YEARLY_DISCOUNT_RATE)
      : 0;

  const afterYearlyAmount = roundMoney(grossAmount - yearlyDiscountAmount);

  let couponDiscountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === "percentage") {
      const rawDiscount =
        (afterYearlyAmount * Number(appliedCoupon.value || 0)) / 100;
      couponDiscountAmount = roundMoney(rawDiscount);
    } else if (appliedCoupon.type === "fixed") {
      const perSystem = toActiveCurrency(Number(appliedCoupon.value || 0));
      const rawDiscount = perSystem * quantity * monthsCount;
      couponDiscountAmount = roundMoney(rawDiscount);
    }
  }

  const totalDiscountAmount = roundMoney(
    yearlyDiscountAmount + couponDiscountAmount
  );

  const subtotal = Math.max(
    0,
    roundMoney(afterYearlyAmount - couponDiscountAmount)
  );

  const vatAmount = roundMoney(subtotal * VAT_RATE);
  const totalAmount = roundMoney(subtotal + vatAmount);

  const maxQty = planMaxQuantity[plan];

  const increaseQty = () => setQuantity((prev) => Math.min(prev + 1, maxQty));
  const decreaseQty = () => setQuantity((prev) => Math.max(prev - 1, 1));

  const handlePlanChange = (newPlan: PlanCode) => {
    setPlan(newPlan);
    setQuantity((prev) => Math.min(prev, planMaxQuantity[newPlan]));
  };

  async function applyCoupon() {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    setCouponError("");
    setAppliedCoupon(null);

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          couponCode: code,
          amount: Number(planPricesUSD[plan] * quantity * monthsCount) || 0,
          currency,
          billingCycle,
        }),
      });

      const json = await res.json();

      if (!json.valid) {
        setCouponError(json.reason || "Invalid coupon code");
        return;
      }

      setAppliedCoupon(json.coupon);
    } catch (err) {
      console.error("Coupon error:", err);
      setCouponError("Unable to validate coupon at the moment.");
    }
  }

  async function handleContinueOrderPaystack() {
    if (submitting) return;
    setErrorMessage(null);

    const cleanCompany = companyName.trim();
    const cleanEmail = email.trim();

    if (!cleanCompany || !cleanEmail) {
      setErrorMessage(
        "Please enter both Company / Hospital Name and Email Address."
      );
      return;
    }

    setSubmitting(true);
    const nowTime = new Date().toLocaleTimeString();

    try {
      const res = await fetch("/api/payments/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: totalAmount,
          currency,
          email: cleanEmail,
          companyName: cleanCompany,
          plan,
          quantity,
          billingCycle,
          months: monthsCount,
          type: "NEW_LICENSE_PURCHASE",
          couponCode: appliedCoupon?.code || null,
          metadata: {
            companyName: cleanCompany,
            email: cleanEmail,
            plan,
            quantity,
            billingCycle,
            months: monthsCount,
            currency,
            grossAmount,
            yearlyDiscountAmount,
            couponDiscountAmount,
            discountAmount: totalDiscountAmount,
            vatAmount,
            totalAmount,
            couponCode: appliedCoupon?.code || null,
          },
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setErrorMessage(
          data.error ||
            "Paystack checkout could not be opened. Check PAYSTACK_SECRET_KEY in .env.local."
        );
        return;
      }

      const authUrl = data.authorization_url || data.authorizationUrl;
      if (data.reference) {
        sessionStorage.setItem("last_paystack_reference", String(data.reference));
      }

      if (authUrl) {
        setOrderInfo({
          reference: String(data.reference || `CTIS-${Date.now()}`),
          message: `Redirecting to Paystack for ${formatMoney(totalAmount)} (${currency}, ${billingCycle})...`,
          updatedAt: nowTime,
        });
        window.location.href = String(authUrl);
        return;
      }

      setErrorMessage(
        "Paystack response did not include an authorization_url."
      );
    } catch {
      setErrorMessage(
        "Network error reaching /api/payments/create-checkout."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopyAccountNumber() {
    try {
      await navigator.clipboard.writeText(BANK_ACCOUNT_NUMBER);
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2500);
    } catch {
      setCopiedAccount(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-[#0A1628] pt-24 pb-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xs border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-8 md:p-10 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-6 bg-white">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-[#2563EB] text-xs font-bold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
              Healthcare, Connected &bull; {currency}
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-[#0A1628] mt-3">
              Buy CentralCore{" "}
              <span className="text-[#2563EB]">EMR License.</span>
            </h1>
            <p className="mt-2 text-base md:text-lg text-slate-600">
              {billingCycle === "yearly" ? "Yearly subscription (15% off)" : "Monthly subscription"} &bull; Billed per computer/system &bull; Auto local currency ({currency})
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 bg-slate-100 p-1 rounded-full self-start">
            <button
              type="button"
              onClick={() => setCurrency("NGN")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                currency === "NGN"
                  ? "bg-[#0A1628] text-white shadow-2xs"
                  : "text-slate-600 hover:text-[#0A1628]"
              }`}
            >
              NGN (₦) Local
            </button>
            <button
              type="button"
              onClick={() => setCurrency("USD")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                currency === "USD"
                  ? "bg-[#0A1628] text-white shadow-2xs"
                  : "text-slate-600 hover:text-[#0A1628]"
              }`}
            >
              USD ($)
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 md:p-12 space-y-10">
          {/* Billing Cycle Toggle */}
          <div className="space-y-3">
            <label className="block text-lg font-bold text-[#0A1628]">
              Billing Cycle
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setBillingCycle("monthly")}
                className={`p-4 rounded-2xl border-2 text-left transition ${
                  billingCycle === "monthly"
                    ? "border-[#2563EB] bg-blue-50/40 shadow-2xs"
                    : "border-slate-200 bg-white hover:border-blue-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#0A1628]">Pay Monthly</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    Billed monthly
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1.5 m-0">
                  Flexible month-to-month billing per system.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBillingCycle("yearly")}
                className={`p-4 rounded-2xl border-2 text-left transition ${
                  billingCycle === "yearly"
                    ? "border-[#2563EB] bg-blue-50/40 shadow-2xs"
                    : "border-slate-200 bg-white hover:border-blue-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#0A1628]">Pay Yearly</span>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Save 15%
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1.5 m-0">
                  12 months billed once with a 15% annual discount.
                </p>
              </button>
            </div>
          </div>

          {/* Plan Selection */}
          <div className="space-y-4">
            <label className="block text-lg font-bold text-[#0A1628]">
              Choose Plan
            </label>

            <div className="grid md:grid-cols-3 gap-5">
              {/* Starter */}
              <div
                onClick={() => handlePlanChange("starter")}
                className={`cursor-pointer p-5 rounded-2xl border-2 transition ${
                  plan === "starter"
                    ? "border-[#2563EB] bg-blue-50/40 shadow-2xs"
                    : "border-slate-200 bg-white hover:border-blue-300"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">🚀</span>
                  <h2 className="text-lg font-bold text-[#0A1628]">Starter</h2>
                </div>
                <p className="text-[#2563EB] font-extrabold mt-2">
                  {formatMoney(effectiveMonthlyUnitPrice)} / computer / month
                </p>
                {billingCycle === "yearly" && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    <span className="line-through mr-1.5">
                      {formatMoney(unitPrice)}/mo
                    </span>
                    <span className="text-emerald-700 font-semibold">
                      15% yearly discount
                    </span>
                  </p>
                )}
                <span className="inline-block mt-2 bg-slate-100 text-[#0A1628] text-xs font-bold px-3 py-1 rounded-full">
                  Max 3 computers
                </span>
                <p className="text-xs text-slate-600 mt-2.5">
                  Cannot install on more than 3 systems
                </p>
              </div>

              {/* Pro */}
              <div
                onClick={() => handlePlanChange("pro")}
                className={`relative cursor-pointer p-5 rounded-2xl border-2 transition ${
                  plan === "pro"
                    ? "border-[#2563EB] bg-blue-50/40 shadow-2xs"
                    : "border-slate-200 bg-white hover:border-blue-300"
                }`}
              >
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#2563EB] text-white text-[11px] font-bold px-3 py-0.5 rounded-full">
                  MOST POPULAR
                </span>
                <div className="flex items-center gap-2.5 mt-1">
                  <span className="text-2xl">💼</span>
                  <h2 className="text-lg font-bold text-[#0A1628]">Pro</h2>
                </div>
                <p className="text-[#2563EB] font-extrabold mt-2">
                  {formatMoney(
                    billingCycle === "yearly"
                      ? roundMoney(toActiveCurrency(planPricesUSD.pro) * (1 - YEARLY_DISCOUNT_RATE))
                      : toActiveCurrency(planPricesUSD.pro)
                  )}{" "}
                  / system / month
                </p>
                {billingCycle === "yearly" && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    <span className="line-through mr-1.5">
                      {formatMoney(toActiveCurrency(planPricesUSD.pro))}/mo
                    </span>
                    <span className="text-emerald-700 font-semibold">
                      15% yearly discount
                    </span>
                  </p>
                )}
                <span className="inline-block mt-2 bg-slate-100 text-[#0A1628] text-xs font-bold px-3 py-1 rounded-full">
                  Max 8 systems
                </span>
                <p className="text-xs text-slate-600 mt-2.5">
                  Cannot install on more than 8 systems
                </p>
              </div>

              {/* Enterprise */}
              <div
                onClick={() => handlePlanChange("enterprise")}
                className={`cursor-pointer p-5 rounded-2xl border-2 transition ${
                  plan === "enterprise"
                    ? "border-[#2563EB] bg-blue-50/40 shadow-2xs"
                    : "border-slate-200 bg-white hover:border-blue-300"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">🏥</span>
                  <h2 className="text-lg font-bold text-[#0A1628]">Enterprise</h2>
                </div>
                <p className="text-[#2563EB] font-extrabold mt-2">
                  {formatMoney(
                    billingCycle === "yearly"
                      ? roundMoney(toActiveCurrency(planPricesUSD.enterprise) * (1 - YEARLY_DISCOUNT_RATE))
                      : toActiveCurrency(planPricesUSD.enterprise)
                  )}{" "}
                  / system / month
                </p>
                {billingCycle === "yearly" && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    <span className="line-through mr-1.5">
                      {formatMoney(toActiveCurrency(planPricesUSD.enterprise))}/mo
                    </span>
                    <span className="text-emerald-700 font-semibold">
                      15% yearly discount
                    </span>
                  </p>
                )}
                <span className="inline-block mt-2 bg-slate-100 text-[#0A1628] text-xs font-bold px-3 py-1 rounded-full">
                  Unlimited systems
                </span>
                <p className="text-xs text-slate-600 mt-2.5">
                  Install on as many computers as needed
                </p>
              </div>
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="space-y-3">
            <label className="block text-lg font-bold text-[#0A1628]">
              Number of Computers / Systems
            </label>

            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={decreaseQty}
                disabled={quantity <= 1}
                className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-[#0A1628] disabled:opacity-40 text-2xl font-bold"
              >
                &ndash;
              </button>

              <input
                type="number"
                value={quantity}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val >= 1 && val <= maxQty) setQuantity(val);
                }}
                className="w-24 text-center text-2xl font-bold border border-slate-300 bg-white text-[#0A1628] rounded-xl py-2.5"
                min="1"
                max={maxQty}
              />

              <button
                type="button"
                onClick={increaseQty}
                disabled={quantity >= maxQty}
                className="w-12 h-12 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 text-[#0A1628] disabled:opacity-40 text-2xl font-bold"
              >
                +
              </button>
            </div>

            <p className="text-sm text-slate-600">
              {plan === "enterprise"
                ? "You can buy as many systems as you need"
                : `Maximum of ${maxQty} systems for this plan`}
            </p>
          </div>

          {/* Coupon */}
          <div className="space-y-3">
            <label className="block text-lg font-bold text-[#0A1628]">
              Coupon Code (optional)
            </label>

            <div className="flex gap-3">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="Enter coupon code"
                className="flex-1 p-3.5 text-base border border-slate-300 bg-white text-[#0A1628] rounded-xl"
              />

              <button
                type="button"
                onClick={applyCoupon}
                className="px-6 py-3 rounded-full bg-[#2563EB] text-white font-semibold hover:bg-blue-700 transition"
              >
                Apply
              </button>
            </div>

            {appliedCoupon && (
              <p className="text-sm text-[#2563EB] font-medium">
                Applied <strong>{appliedCoupon.code}</strong> &mdash;{" "}
                {appliedCoupon.type === "percentage"
                  ? `${appliedCoupon.value}% off`
                  : `${formatMoney(toActiveCurrency(Number(appliedCoupon.value || 0)))} off × ${quantity}`}
              </p>
            )}

            {couponError && (
              <p className="text-sm text-red-600">{couponError}</p>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="bg-slate-50 p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-2">
            <div className="flex justify-between text-base sm:text-lg text-slate-700">
              <span>
                {billingCycle === "yearly"
                  ? `12-Month Standard Fee (${quantity} × ${formatMoney(unitPrice)} × 12)`
                  : `Monthly Fee (${quantity} × ${formatMoney(unitPrice)})`}
              </span>
              <span className="font-semibold text-[#0A1628]">
                {formatMoney(grossAmount)}
              </span>
            </div>

            {yearlyDiscountAmount > 0 && (
              <div className="flex justify-between text-base sm:text-lg text-emerald-700 font-medium">
                <span>Yearly Discount (15% off)</span>
                <span>-{formatMoney(yearlyDiscountAmount)}</span>
              </div>
            )}

            {couponDiscountAmount > 0 && (
              <div className="flex justify-between text-base sm:text-lg text-emerald-700">
                <span>Coupon Discount</span>
                <span>-{formatMoney(couponDiscountAmount)}</span>
              </div>
            )}

            <div className="flex justify-between text-base sm:text-lg text-slate-700">
              <span>VAT (7.5%)</span>
              <span className="font-semibold text-[#0A1628]">
                {formatMoney(vatAmount)}
              </span>
            </div>

            <hr className="border-slate-200 my-3" />

            <div className="flex justify-between text-xl sm:text-2xl font-extrabold text-[#0A1628]">
              <span>
                {billingCycle === "yearly"
                  ? "Total (12 Months)"
                  : "Total (This Month)"}
              </span>
              <span className="text-[#2563EB]">{formatMoney(totalAmount)}</span>
            </div>
          </div>

          {/* Company & Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block text-base font-bold text-[#0A1628]">
                Company / Hospital Name
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Enter company or hospital name"
                className="w-full p-3.5 text-base border border-slate-300 bg-white text-[#0A1628] rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-base font-bold text-[#0A1628]">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full p-3.5 text-base border border-slate-300 bg-white text-[#0A1628] rounded-xl"
              />
            </div>
          </div>

          {errorMessage && (
            <div className="p-4 rounded-xl text-sm font-medium bg-red-50 text-red-700 border border-red-200">
              {errorMessage}
            </div>
          )}

          {orderInfo && (
            <div className="p-4 rounded-xl bg-blue-50 text-[#0A1628] border border-blue-200 space-y-1">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                <span>Order Reference: {orderInfo.reference}</span>
                <span>Updated {orderInfo.updatedAt}</span>
              </div>
              <p className="text-sm font-medium m-0">{orderInfo.message}</p>
            </div>
          )}

          {/* Paystack Checkout Button */}
          <button
            type="button"
            onClick={handleContinueOrderPaystack}
            disabled={submitting || !email.trim() || !companyName.trim()}
            className={`w-full py-4 text-lg font-bold rounded-full transition ${
              submitting || !email.trim() || !companyName.trim()
                ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                : "bg-[#0A1628] text-white hover:bg-slate-800 shadow-sm"
            }`}
          >
            {submitting
              ? "Opening Paystack..."
              : `Continue Order (${formatMoney(totalAmount)})`}
          </button>

          {/* BANK TRANSFER MODULE */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-[#0A1628]">
                Pay by Bank Transfer ({BANK_NAME})
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                You can also transfer directly into our account below and confirm your transfer.
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-1.5 text-sm text-slate-800">
              <p className="m-0">
                <strong>Bank:</strong> {BANK_NAME}
              </p>
              <p className="m-0">
                <strong>Account Number:</strong> {BANK_ACCOUNT_NUMBER}
              </p>
              <p className="m-0">
                <strong>Account Name:</strong> {BANK_ACCOUNT_NAME}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={handleCopyAccountNumber}
                className="w-full py-3 rounded-full bg-[#2563EB] text-white text-sm font-semibold hover:bg-blue-700 transition"
              >
                {copiedAccount
                  ? `Account Copied (${BANK_ACCOUNT_NUMBER})`
                  : "Copy Account Number"}
              </button>

              <button
                type="button"
                onClick={() =>
                  setOrderInfo({
                    reference: orderInfo?.reference || `CTIS-${Date.now()}`,
                    message: `Transfer to ${BANK_NAME} (${BANK_ACCOUNT_NUMBER}) marked as paid.`,
                    updatedAt: new Date().toLocaleTimeString(),
                  })
                }
                className="w-full py-3 rounded-full bg-[#0A1628] text-white text-sm font-semibold hover:bg-slate-800 transition"
              >
                I Have Paid &mdash; Confirm Transfer
              </button>

              <label className="w-full py-3 rounded-full border border-slate-300 bg-white text-[#0A1628] text-sm font-semibold hover:bg-slate-100 transition text-center cursor-pointer">
                Upload Proof of Payment
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={() =>
                    setOrderInfo({
                      reference: orderInfo?.reference || `CTIS-${Date.now()}`,
                      message: `Proof of payment attached for transfer to ${BANK_ACCOUNT_NUMBER}.`,
                      updatedAt: new Date().toLocaleTimeString(),
                    })
                  }
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  window.location.href = "intent://bankapp#Intent;scheme=bank;end";
                }}
                className="w-full py-3 rounded-full border border-slate-300 bg-white text-[#0A1628] text-sm font-semibold hover:bg-slate-100 transition"
              >
                Open Bank App
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}