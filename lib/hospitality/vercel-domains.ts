export interface AttachDomainInput {
  domain: string;
  projectId: string;
  teamId?: string;
  redirectTo?: string;
}

export interface AttachDomainResult {
  name: string;
  verified: boolean;
  alreadyExists: boolean;
  verification?: Array<{ type: string; domain: string; value: string }>;
}

export function normalizeDomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '');
}

export async function attachVercelProjectDomain(
  input: AttachDomainInput
): Promise<AttachDomainResult> {
  const token = process.env.VERCEL_TOKEN;
  if (!token) {
    throw new Error('Missing VERCEL_TOKEN');
  }

  const domain = normalizeDomain(input.domain);
  const url = new URL(
    `https://api.vercel.com/v10/projects/${encodeURIComponent(input.projectId)}/domains`
  );
  if (input.teamId) {
    url.searchParams.set('teamId', input.teamId);
  }

  const body: Record<string, unknown> = { name: domain };
  if (input.redirectTo) {
    body.redirect = normalizeDomain(input.redirectTo);
    body.redirectStatusCode = 307;
  }

  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));

  if (res.status === 409) {
    return { name: domain, verified: true, alreadyExists: true };
  }

  if (!res.ok) {
    const message = data?.error?.message || `Vercel domain API failed (${res.status})`;
    throw new Error(message);
  }

  return {
    name: data?.name ?? domain,
    verified: Boolean(data?.verified),
    alreadyExists: false,
    verification: Array.isArray(data?.verification) ? data.verification : undefined,
  };
}