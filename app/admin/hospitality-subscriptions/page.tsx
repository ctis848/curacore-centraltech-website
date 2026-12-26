'use client';

import HospitalityLicenseGenerator from '@/components/admin/HospitalityLicenseGenerator';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

type PlanCode = 'STARTER' | 'GROWTH' | 'ENTERPRISE';
type SubStatus = 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'EXPIRED' | 'CANCELLED';
type CurrencyCode = 'NGN' | 'USD' | 'EUR' | 'GBP';

interface HospitalitySubscription {
  rowKey: string;
  tenantId: string;
  propertyName: string;
  slug: string;
  customDomain?: string;
  contactEmail: string;
  plan: PlanCode;
  status: SubStatus;
  primaryCurrency: CurrencyCode;
  branches: string[];
  maxRooms: number;
  maxStaff: number;
  maxBranches: number; // 0 = unlimited
  billingCycleEnd: string;
}

const PLAN_PRESETS: Record<
  PlanCode,
  { maxRooms: number; maxStaff: number; maxBranches: number }
> = {
  STARTER: { maxRooms: 15, maxStaff: 10, maxBranches: 1 },
  GROWTH: { maxRooms: 60, maxStaff: 35, maxBranches: 5 },
  ENTERPRISE: { maxRooms: 500, maxStaff: 250, maxBranches: 0 },
};

function normalizePlan(raw: unknown): PlanCode {
  const v = String(raw ?? 'ENTERPRISE').toUpperCase();
  if (v === 'STARTER' || v === 'GROWTH' || v === 'ENTERPRISE') return v;
  return 'ENTERPRISE';
}

function normalizeStatus(raw: unknown): SubStatus {
  const v = String(raw ?? 'TRIAL').toUpperCase();
  if (
    v === 'TRIAL' ||
    v === 'ACTIVE' ||
    v === 'SUSPENDED' ||
    v === 'EXPIRED' ||
    v === 'CANCELLED'
  ) {
    return v;
  }
  return 'TRIAL';
}

function normalizeCurrency(raw: unknown): CurrencyCode {
  const v = String(raw ?? 'NGN').toUpperCase();
  if (v === 'NGN' || v === 'USD' || v === 'EUR' || v === 'GBP') return v;
  return 'NGN';
}

function normalizeSubscription(
  raw: Record<string, unknown>,
  index: number
): HospitalitySubscription {
  const tenantId = String(raw.tenantId ?? raw.tenant_id ?? '').trim();
  const propertyName = String(
    raw.propertyName ?? raw.property_name ?? raw.company_name ?? ''
  ).trim();
  const unlimitedLocations =
    raw.unlimited_locations !== undefined
      ? Boolean(raw.unlimited_locations)
      : Number(raw.maxBranches ?? 0) === 0;

  const rawMaxBranches =
    raw.maxBranches ?? raw.max_branches ?? (unlimitedLocations ? 0 : 1);
  const maxBranches = unlimitedLocations ? 0 : Math.max(1, Number(rawMaxBranches) || 1);

  const branches = Array.isArray(raw.branches)
    ? raw.branches.map((b) => String(b).trim()).filter(Boolean)
    : ['Main Branch'];

  const billingCycleEnd = String(
    raw.billingCycleEnd ??
      raw.current_period_end ??
      raw.updated_at ??
      raw.created_at ??
      ''
  );

  return {
    rowKey: tenantId || String(raw.id ?? `sub-${index}`),
    tenantId: tenantId || `sub-${index}`,
    propertyName: propertyName || 'Unnamed Property',
    slug: String(raw.slug ?? tenantId),
    customDomain:
      raw.customDomain !== undefined
        ? String(raw.customDomain || '')
        : String(raw.custom_domain || '') || undefined,
    contactEmail: String(raw.contactEmail ?? raw.contact_email ?? ''),
    plan: normalizePlan(raw.plan ?? raw.plan_code),
    status: normalizeStatus(raw.status),
    primaryCurrency: normalizeCurrency(
      raw.primaryCurrency ?? raw.primary_currency
    ),
    branches: branches.length ? branches : ['Main Branch'],
    maxRooms: Number(raw.maxRooms ?? raw.max_rooms ?? 0) || 0,
    maxStaff: Number(raw.maxStaff ?? raw.max_staff ?? 0) || 0,
    maxBranches,
    billingCycleEnd,
  };
}

export default function HospitalitySubscriptionsPage() {
  const router = useRouter();
  const supabase = supabaseBrowser();

  const [authorized, setAuthorized] = useState(false);
  const [items, setItems] = useState<HospitalitySubscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyTenantId, setBusyTenantId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);

  const [propertyName, setPropertyName] = useState('');
  const [tenantId, setTenantId] = useState('');
  const [customDomain, setCustomDomain] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [plan, setPlan] = useState<PlanCode>('ENTERPRISE');
  const [status, setStatus] = useState<SubStatus>('ACTIVE');
  const [primaryCurrency, setPrimaryCurrency] = useState<CurrencyCode>('NGN');
  const [branchesText, setBranchesText] = useState('Abuja, Lagos');
  const [unlimitedBranches, setUnlimitedBranches] = useState(true);
  const [maxRooms, setMaxRooms] = useState(String(PLAN_PRESETS.ENTERPRISE.maxRooms));
  const [maxStaff, setMaxStaff] = useState(String(PLAN_PRESETS.ENTERPRISE.maxStaff));
  const [maxBranches, setMaxBranches] = useState('0');
  const [billingDays, setBillingDays] = useState('30');
  const [ownerFullName, setOwnerFullName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');

  const buildAuthHeaders = useCallback(
    async (extra: Record<string, string> = {}): Promise<Record<string, string>> => {
      const headers: Record<string, string> = { ...extra };
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.access_token) {
          headers.Authorization = `Bearer ${session.access_token}`;
        }
      } catch {
        // Fall back to cookie-based session
      }
      return headers;
    },
    [supabase]
  );

  const loadSubscriptions = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const headers = await buildAuthHeaders();
      const res = await fetch('/api/admin/hospitality-tenants', {
        cache: 'no-store',
        credentials: 'include',
        headers,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || `Failed to load subscriptions (${res.status}).`);
        return;
      }
      const rawList = Array.isArray(data.subscriptions) ? data.subscriptions : [];
      setItems(
        rawList.map((row: Record<string, unknown>, idx: number) =>
          normalizeSubscription(row, idx)
        )
      );
    } catch {
      setErrorMsg('Network error loading hospitality subscriptions.');
    } finally {
      setLoading(false);
    }
  }, [buildAuthHeaders]);

  useEffect(() => {
    let cancelled = false;
    async function guard() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user || user.email?.endsWith('@client.com')) {
        router.replace('/auth/admin/login');
        return;
      }
      setAuthorized(true);
      await loadSubscriptions();
    }
    void guard();
    return () => {
      cancelled = true;
    };
  }, [router, supabase, loadSubscriptions]);

  const handlePlanChange = (nextPlan: PlanCode) => {
    setPlan(nextPlan);
    const preset = PLAN_PRESETS[nextPlan];
    setMaxRooms(String(preset.maxRooms));
    setMaxStaff(String(preset.maxStaff));
    const isUnlim = preset.maxBranches === 0;
    setUnlimitedBranches(isUnlim);
    setMaxBranches(String(preset.maxBranches));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setNoticeMsg(null);

    const branches = branchesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const renewalDays = Math.max(7, Number(billingDays) || 30);

    try {
      const headers = await buildAuthHeaders({ 'Content-Type': 'application/json' });
      const res = await fetch('/api/admin/hospitality-tenants', {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          propertyName: propertyName.trim(),
          tenantId: tenantId.trim() || undefined,
          customDomain: customDomain.trim() || undefined,
          contactEmail: contactEmail.trim().toLowerCase(),
          plan,
          planCode: plan,
          status,
          primaryCurrency,
          branches: branches.length ? branches : ['Main Branch'],
          maxRooms: Math.max(1, Number(maxRooms) || 15),
          maxStaff: Math.max(1, Number(maxStaff) || 10),
          unlimitedLocations: unlimitedBranches,
          maxBranches: unlimitedBranches ? 0 : Math.max(1, Number(maxBranches) || 1),
          renewalDays,
          billingDays: renewalDays,
          ownerFullName: ownerFullName.trim() || undefined,
          ownerEmail: ownerEmail.trim().toLowerCase() || undefined,
          ownerPassword: ownerPassword || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || `Could not create subscription (${res.status}).`);
        return;
      }
      setNoticeMsg(data.message || 'Subscription provisioned.');
      setPropertyName('');
      setTenantId('');
      setCustomDomain('');
      setContactEmail('');
      setOwnerFullName('');
      setOwnerEmail('');
      setOwnerPassword('');
      await loadSubscriptions();
    } catch {
      setErrorMsg('Network error saving subscription.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (sub: HospitalitySubscription) => {
    const nextStatus: SubStatus = sub.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    setBusyTenantId(sub.tenantId);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const headers = await buildAuthHeaders({ 'Content-Type': 'application/json' });
      const res = await fetch('/api/admin/hospitality-tenants', {
        method: 'PATCH',
        credentials: 'include',
        headers,
        body: JSON.stringify({ tenantId: sub.tenantId, status: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not toggle status.');
        return;
      }
      setItems((prev) =>
        prev.map((row) =>
          row.tenantId === sub.tenantId ? { ...row, status: nextStatus } : row
        )
      );
      setNoticeMsg(`${sub.propertyName} is now ${nextStatus}.`);
    } finally {
      setBusyTenantId(null);
    }
  };

  const handleRenew30Days = async (sub: HospitalitySubscription) => {
    setBusyTenantId(sub.tenantId);
    setErrorMsg(null);
    setNoticeMsg(null);
    const anchor = Math.max(Date.now(), Date.parse(sub.billingCycleEnd) || Date.now());
    const nextEnd = new Date(anchor + 30 * 86400000).toISOString();
    try {
      const headers = await buildAuthHeaders({ 'Content-Type': 'application/json' });
      const res = await fetch('/api/admin/hospitality-tenants', {
        method: 'PATCH',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          tenantId: sub.tenantId,
          status: 'ACTIVE',
          billingCycleEnd: nextEnd,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not renew subscription.');
        return;
      }
      setItems((prev) =>
        prev.map((row) =>
          row.tenantId === sub.tenantId
            ? { ...row, status: 'ACTIVE', billingCycleEnd: nextEnd }
            : row
        )
      );
      setNoticeMsg(`Extended ${sub.propertyName} by 30 days.`);
    } finally {
      setBusyTenantId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter((s) =>
      `${s.tenantId} ${s.propertyName} ${s.contactEmail} ${s.customDomain || ''}`
        .toLowerCase()
        .includes(q)
    );
  }, [items, search]);

  if (!authorized) {
    return (
      <div className="p-8 text-sm text-slate-600">Verifying CentralCore admin session...</div>
    );
  }

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            CentralCore SaaS Control
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] mt-1">
            Hospitality Property Subscriptions
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Register hotels and vacation homes with isolated branding, unlimited branches, plan quotas, and status controls.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadSubscriptions()}
          className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold hover:bg-slate-50 cursor-pointer"
        >
          Refresh
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}
      {noticeMsg && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          {noticeMsg}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
      >
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
          Register New Property Subscription
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            value={propertyName}
            onChange={(e) => setPropertyName(e.target.value)}
            placeholder="Company / Hotel Name"
            required
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            placeholder="Tenant ID (e.g. ten_suncrest)"
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono"
          />
          <input
            type="text"
            value={customDomain}
            onChange={(e) => setCustomDomain(e.target.value)}
            placeholder="Custom domain (optional)"
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
          <input
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="Owner billing email"
            required
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />

          <select
            value={plan}
            onChange={(e) => handlePlanChange(e.target.value as PlanCode)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          >
            <option value="STARTER">STARTER</option>
            <option value="GROWTH">GROWTH</option>
            <option value="ENTERPRISE">ENTERPRISE</option>
          </select>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as SubStatus)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="TRIAL">TRIAL</option>
            <option value="SUSPENDED">SUSPENDED</option>
          </select>
          <select
            value={primaryCurrency}
            onChange={(e) => setPrimaryCurrency(e.target.value as CurrencyCode)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          >
            <option value="NGN">NGN</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="GBP">GBP</option>
          </select>
          <input
            type="number"
            min={7}
            value={billingDays}
            onChange={(e) => setBillingDays(e.target.value)}
            placeholder="Billing days"
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
          <input
            type="text"
            value={branchesText}
            onChange={(e) => setBranchesText(e.target.value)}
            placeholder="Initial locations (comma-separated)"
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
          <label className="border border-slate-300 rounded-xl px-3 py-2 text-xs flex items-center justify-between">
            <span>Max Rooms</span>
            <input
              type="number"
              min={1}
              value={maxRooms}
              onChange={(e) => setMaxRooms(e.target.value)}
              className="w-20 text-right font-bold"
            />
          </label>
          <label className="border border-slate-300 rounded-xl px-3 py-2 text-xs flex items-center justify-between">
            <span>Max Staff</span>
            <input
              type="number"
              min={1}
              value={maxStaff}
              onChange={(e) => setMaxStaff(e.target.value)}
              className="w-20 text-right font-bold"
            />
          </label>
          <div className="border border-slate-300 rounded-xl px-3 py-2 text-xs flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={unlimitedBranches}
                onChange={(e) => setUnlimitedBranches(e.target.checked)}
              />
              <span>Unlimited Locations</span>
            </label>
            {!unlimitedBranches && (
              <input
                type="number"
                min={1}
                value={maxBranches}
                onChange={(e) => setMaxBranches(e.target.value)}
                className="w-16 text-right font-bold"
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={ownerFullName}
            onChange={(e) => setOwnerFullName(e.target.value)}
            placeholder="Property Admin Name (optional)"
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
          <input
            type="email"
            value={ownerEmail}
            onChange={(e) => setOwnerEmail(e.target.value)}
            placeholder="Property Admin Login Email"
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
          <input
            type="password"
            value={ownerPassword}
            onChange={(e) => setOwnerPassword(e.target.value)}
            placeholder="Initial Password (8+ chars)"
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-[#0A1628] text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Provisioning...' : 'Register Subscription'}
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tenant ID, company name, domain, email..."
          className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
        />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase text-slate-600">
            <tr>
              <th className="py-3 px-4">Company &amp; Tenant</th>
              <th className="py-3 px-4">Plan &amp; Limits</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Renewal</th>
              <th className="py-3 px-4 text-right">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {loading ? (
              <tr key="loading-row">
                <td colSpan={5} className="py-5 px-4 text-xs text-slate-500">
                  Loading subscriptions...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr key="empty-row">
                <td colSpan={5} className="py-5 px-4 text-xs text-slate-500">
                  No subscriptions found.
                </td>
              </tr>
            ) : (
              filtered.map((sub) => {
                const busy = busyTenantId === sub.tenantId;
                return (
                  <tr key={sub.rowKey}>
                    <td className="py-3 px-4">
                      <p className="font-bold text-[#0A1628]">{sub.propertyName}</p>
                      <p className="font-mono text-xs text-slate-500">{sub.tenantId}</p>
                      {sub.customDomain && (
                        <p className="text-xs text-[#2563EB]">{sub.customDomain}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      <p className="font-bold">
                        {sub.plan} · {sub.primaryCurrency}
                      </p>
                      <p className="text-slate-500">
                        Rooms: {sub.maxRooms} · Staff: {sub.maxStaff} · Locations:{' '}
                        {sub.maxBranches === 0 ? 'Unlimited' : sub.maxBranches}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          sub.status === 'ACTIVE'
                            ? 'bg-emerald-50 text-emerald-700'
                            : sub.status === 'TRIAL'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {sub.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {sub.billingCycleEnd ? sub.billingCycleEnd.slice(0, 10) : '—'}
                    </td>
                    <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleToggleStatus(sub)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-bold hover:bg-slate-50 cursor-pointer disabled:opacity-50"
                      >
                        {sub.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleRenew30Days(sub)}
                        className="px-3 py-1.5 rounded-lg bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 cursor-pointer disabled:opacity-50"
                      >
                        +30d
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <HospitalityLicenseGenerator />
    </div>
  );
}