'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabaseBrowser } from '@/lib/supabase/client';

interface SubscriptionSummary {
  tenant_id: string;
  property_name: string;
  custom_domain: string | null;
  contact_email: string;
  plan_code: 'STARTER' | 'GROWTH' | 'ENTERPRISE';
  status: 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'EXPIRED' | 'CANCELLED';
  primary_currency: 'NGN' | 'USD' | 'EUR' | 'GBP';
  max_rooms: number;
  max_staff: number;
  unlimited_locations: boolean;
  branches: string[];
  renewal_days: number;
  current_period_end: string | null;
}

interface HospitalityStatusResponse {
  membershipRole: string | null;
  subscription: SubscriptionSummary | null;
}

export default function ClientHospitalityPage() {
  const router = useRouter();
  const supabase = supabaseBrowser();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userEmail, setUserEmail] = useState<string>('');
  const [membershipRole, setMembershipRole] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Inline license redemption state
  const [licenseCode, setLicenseCode] = useState('');
  const [tenantIdInput, setTenantIdInput] = useState('');
  const [propertyNameInput, setPropertyNameInput] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [redeemNotice, setRedeemNotice] = useState<string | null>(null);
  const [redeemError, setRedeemError] = useState<string | null>(null);

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  }, [supabase]);

  const loadPortalData = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const token = await getAccessToken();
      const res = await fetch('/api/client/hospitality', {
        cache: 'no-store',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.status === 401) {
        router.replace('/auth/client/login');
        return;
      }

      const data = (await res.json().catch(() => ({}))) as HospitalityStatusResponse & {
        error?: string;
      };

      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to load hospitality subscription.');
        return;
      }

      setMembershipRole(data.membershipRole ?? null);
      setSubscription(data.subscription ?? null);
      if (data.subscription?.tenant_id) {
        setTenantIdInput(data.subscription.tenant_id);
      }
    } catch {
      setErrorMsg('Network error loading your hospitality portal.');
    } finally {
      setLoading(false);
    }
  }, [getAccessToken, router]);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (cancelled) return;
      if (!user) {
        router.replace('/auth/client/login');
        return;
      }
      setUserEmail(user.email || '');
      setCheckingAuth(false);
      await loadPortalData();
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [router, supabase, loadPortalData]);

  const handleRedeemLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setRedeeming(true);
    setRedeemError(null);
    setRedeemNotice(null);

    try {
      const token = await getAccessToken();
      if (!token) {
        setRedeemError('Your session expired. Please sign in again.');
        return;
      }

      const res = await fetch('/api/license/redeem', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          licenseCode: licenseCode.trim().toUpperCase(),
          tenantId: tenantIdInput.trim() || undefined,
          propertyName: propertyNameInput.trim() || undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRedeemError(data.error || 'Unable to redeem license code.');
        return;
      }

      // Refresh JWT so app_metadata.tenant_id is immediately available
      await supabase.auth.refreshSession().catch(() => null);

      setLicenseCode('');
      setPropertyNameInput('');
      setRedeemNotice(data.message || 'License redeemed and subscription activated.');
      await loadPortalData();
    } catch {
      setRedeemError('Network error while redeeming license.');
    } finally {
      setRedeeming(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.replace('/auth/client/login');
  };

  if (checkingAuth) {
    return (
      <div className="p-8 text-sm text-slate-600">
        Verifying client hospitality session...
      </div>
    );
  }

  const isActive = subscription?.status === 'ACTIVE' || subscription?.status === 'TRIAL';

  return (
    <div className="p-6 sm:p-8 max-w-6xl mx-auto space-y-6">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
            CentralCore Hospitality Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0A1628] mt-1">
            {subscription?.property_name || 'Property Subscription'}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Signed in as <span className="font-semibold">{userEmail}</span>
            {membershipRole ? ` · Role: ${membershipRole}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadPortalData()}
            className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold hover:bg-slate-50 cursor-pointer"
          >
            Refresh
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="px-4 py-2 rounded-xl bg-[#0A1628] text-white text-xs font-bold hover:bg-slate-800 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">
          Loading subscription details...
        </div>
      ) : subscription ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
            <p className="text-xs font-bold uppercase text-slate-500">Status &amp; Plan</p>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  subscription.status === 'ACTIVE'
                    ? 'bg-emerald-50 text-emerald-700'
                    : subscription.status === 'TRIAL'
                    ? 'bg-amber-50 text-amber-800'
                    : 'bg-rose-50 text-rose-700'
                }`}
              >
                {subscription.status}
              </span>
              <span className="text-sm font-extrabold text-[#0A1628]">
                {subscription.plan_code} · {subscription.primary_currency}
              </span>
            </div>
            <p className="font-mono text-xs text-slate-500 pt-1">
              Tenant: {subscription.tenant_id}
            </p>
            {subscription.custom_domain && (
              <p className="text-xs text-[#2563EB]">{subscription.custom_domain}</p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
            <p className="text-xs font-bold uppercase text-slate-500">Property Quotas</p>
            <p className="text-sm font-bold text-[#0A1628]">
              Max Rooms: {subscription.max_rooms} · Max Staff: {subscription.max_staff}
            </p>
            <p className="text-xs text-slate-600">
              Locations:{' '}
              {subscription.unlimited_locations
                ? 'Unlimited'
                : `${subscription.branches?.length || 1} configured`}
            </p>
            <p className="text-xs text-slate-500">
              Branches: {(subscription.branches || ['Main Branch']).join(', ')}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2">
            <p className="text-xs font-bold uppercase text-slate-500">Renewal Window</p>
            <p className="text-lg font-extrabold text-[#0A1628]">
              {subscription.current_period_end
                ? subscription.current_period_end.slice(0, 10)
                : 'Not scheduled'}
            </p>
            <p className="text-xs text-slate-600">
              Cycle length: {subscription.renewal_days} days
            </p>
            <p className="text-xs text-slate-500">
              {isActive
                ? 'Control-plane entitlement is active.'
                : 'Redeem a license code below to restore access.'}
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-sm text-amber-900">
          No hospitality property is linked to your account yet. Redeem a license code below to
          provision and activate your subscription.
        </div>
      )}

      <form
        onSubmit={handleRedeemLicense}
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
      >
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-700">
            Redeem or Extend License Key
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Activates a new property or extends your current subscription period in Supabase.
          </p>
        </div>

        {redeemError && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {redeemError}
          </div>
        )}
        {redeemNotice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
            {redeemNotice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            value={licenseCode}
            onChange={(e) => setLicenseCode(e.target.value)}
            placeholder="License Code (e.g. HOSP-XXXX-YYYY)"
            required
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono uppercase"
          />
          <input
            type="text"
            value={tenantIdInput}
            onChange={(e) => setTenantIdInput(e.target.value)}
            placeholder="Tenant ID (optional if already linked)"
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono"
          />
          <input
            type="text"
            value={propertyNameInput}
            onChange={(e) => setPropertyNameInput(e.target.value)}
            placeholder="Property Name (for new tenant)"
            className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={redeeming}
          className="px-5 py-2.5 rounded-xl bg-[#0A1628] text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
        >
          {redeeming ? 'Redeeming...' : 'Redeem License'}
        </button>
      </form>
    </div>
  );
}