export type TenantSubscriptionStatus = 'TRIAL' | 'ACTIVE' | 'SUSPENDED';
export type TenantSubscriptionPlan = 'STARTER' | 'GROWTH' | 'ENTERPRISE';

export interface TenantContextSummary {
  tenantId: string;
  slug?: string;
  customDomain?: string | null;
  status?: TenantSubscriptionStatus;
  plan?: TenantSubscriptionPlan;
}

const tenantContextCache = new Map<string, TenantContextSummary>();

export function normalizeHost(host?: string | null): string {
  if (!host) return '';
  return host.trim().toLowerCase().replace(/:\d+$/, '');
}

export function getCachedTenantContext(key: string): TenantContextSummary | undefined {
  return tenantContextCache.get(key.trim().toLowerCase());
}

export function setCachedTenantContext(
  key: string,
  context: TenantContextSummary
): void {
  const normalized = key.trim().toLowerCase();
  if (!normalized) return;
  tenantContextCache.set(normalized, { ...context, tenantId: context.tenantId });
}

export function invalidateTenantContextCache(tenantIdOrKey?: string): void {
  if (!tenantIdOrKey) {
    tenantContextCache.clear();
    return;
  }

  const target = tenantIdOrKey.trim().toLowerCase();
  for (const [key, entry] of tenantContextCache.entries()) {
    if (
      key === target ||
      entry.tenantId.toLowerCase() === target ||
      entry.slug?.toLowerCase() === target ||
      entry.customDomain?.toLowerCase() === target
    ) {
      tenantContextCache.delete(key);
    }
  }
}