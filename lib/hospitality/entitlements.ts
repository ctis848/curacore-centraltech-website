import crypto from "crypto";

export interface EntitlementPayload {
  iss: "centralcore-control-plane";
  sub: string; // tenant_id
  domain: string;
  plan_code: "STARTER" | "GROWTH" | "ENTERPRISE";
  status: "TRIAL" | "ACTIVE" | "SUSPENDED" | "EXPIRED" | "CANCELLED";
  max_rooms: number;
  max_staff: number;
  unlimited_locations: boolean;
  period_end: string; // ISO timestamp
  iat: number;
  exp: number;
  jti: string;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(input: string): Buffer {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + "=".repeat(padLen), "base64");
}

export function signEntitlementJwt(
  payload: Omit<EntitlementPayload, "iss" | "iat" | "exp" | "jti">,
  privateKeyPem: string,
  ttlSeconds = 900
): string {
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: EntitlementPayload = {
    ...payload,
    iss: "centralcore-control-plane",
    iat: now,
    exp: now + ttlSeconds,
    jti: crypto.randomUUID(),
  };

  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const signingInput = `${header}.${body}`;

  const signature = crypto
    .createSign("RSA-SHA256")
    .update(signingInput)
    .end()
    .sign(privateKeyPem);

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

export function verifyEntitlementJwt(
  token: string,
  publicKeyPem: string,
  expectedTenantId: string,
  expectedDomain: string,
  graceSeconds = 86_400
): { valid: boolean; payload?: EntitlementPayload; reason?: string } {
  const parts = token.split(".");
  if (parts.length !== 3) return { valid: false, reason: "MALFORMED_TOKEN" };

  const [headerB64, payloadB64, sigB64] = parts;
  const signingInput = `${headerB64}.${payloadB64}`;

  const ok = crypto
    .createVerify("RSA-SHA256")
    .update(signingInput)
    .end()
    .verify(publicKeyPem, base64UrlDecode(sigB64));

  if (!ok) return { valid: false, reason: "INVALID_SIGNATURE" };

  let payload: EntitlementPayload;
  try {
    payload = JSON.parse(base64UrlDecode(payloadB64).toString("utf8"));
  } catch {
    return { valid: false, reason: "INVALID_PAYLOAD" };
  }

  if (payload.iss !== "centralcore-control-plane") {
    return { valid: false, reason: "INVALID_ISSUER" };
  }
  if (payload.sub !== expectedTenantId) {
    return { valid: false, reason: "TENANT_MISMATCH" };
  }
  if (payload.domain.toLowerCase() !== expectedDomain.toLowerCase()) {
    return { valid: false, reason: "DOMAIN_MISMATCH" };
  }

  const now = Math.floor(Date.now() / 1000);
  if (now > payload.exp + graceSeconds) {
    return { valid: false, reason: "TOKEN_EXPIRED_BEYOND_GRACE" };
  }
  if (payload.status !== "ACTIVE" && payload.status !== "TRIAL") {
    return { valid: false, reason: `SUBSCRIPTION_${payload.status}`, payload };
  }

  return { valid: true, payload };
}

export function verifyWebhookHmac(
  rawBody: string,
  signatureHeader: string | null,
  timestampHeader: string | null,
  secret: string,
  maxSkewSeconds = 300
): boolean {
  if (!signatureHeader || !timestampHeader) return false;
  const ts = Number(timestampHeader);
  if (!Number.isFinite(ts)) return false;
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - ts) > maxSkewSeconds) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${ts}.${rawBody}`)
    .digest("hex");

  const actualBuf = Buffer.from(signatureHeader, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}