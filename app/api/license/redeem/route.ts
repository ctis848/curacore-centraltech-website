// FILE: app/api/license/redeem/route.ts
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { invalidateTenantContextCache } from "@/lib/tenant-context";

const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;
const PAYSTACK_BASE = "https://api.paystack.co";

async function resolveAuthenticatedUser(req: Request) {
  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length).trim()
    : "";

  if (!token) {
    return null;
  }

  const { data, error } = await supabaseAdmin.auth.getUser(token);
  if (error || !data.user) {
    return null;
  }

  return data.user;
}

function slugifyTenantId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function verifyPaystackPayment(reference: string) {
  if (!PAYSTACK_SECRET_KEY) {
    return null;
  }

  const res = await fetch(
    `${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`,
    {
      headers: {
        Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    }
  );

  const json = await res.json().catch(() => null);
  const tx = json?.data;
  if (!res.ok || !json?.status || !tx) {
    return null;
  }

  return {
    paid: String(tx.status || "").toLowerCase() === "success",
    email: String(tx.customer?.email || "").trim().toLowerCase(),
    amount: Number(tx.amount || 0) / 100,
    currency: String(tx.currency || "NGN").toUpperCase(),
    metadata: (tx.metadata || {}) as Record<string, unknown>,
    paidAt: tx.paid_at || new Date().toISOString(),
  };
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const licenseCode = String(body.licenseCode ?? body.code ?? "")
    .trim()
    .toUpperCase();
  const paymentReference = String(
    body.paymentReference ?? body.reference ?? body.ref ?? ""
  ).trim();

  if (!licenseCode) {
    return NextResponse.json(
      { error: "A valid license code is required." },
      { status: 400 }
    );
  }

  if (!paymentReference) {
    return NextResponse.json(
      {
        error:
          "A verified Paystack payment reference is required before redeeming.",
      },
      { status: 402 }
    );
  }

  const requestedTenantId = slugifyTenantId(String(body.tenantId ?? ""));
  const requestedPropertyName = String(body.propertyName ?? "").trim();
  const requestedContactEmail = String(
    body.contactEmail ?? body.ownerEmail ?? ""
  )
    .trim()
    .toLowerCase();
  const requestedBranches = Array.isArray(body.branches)
    ? body.branches.map((b) => String(b).trim()).filter(Boolean)
    : [];
  const requestedDomain = String(body.customDomain ?? "").trim() || null;

  const db = supabaseAdmin.schema("hospitality");

  try {
    // 0. Pre-validate license before checking payment or claiming anything
    const { data: license, error: fetchError } = await db
      .from("subscription_licenses")
      .select(
        "id, license_code, plan_code, renewal_days, max_rooms, max_staff, unlimited_locations, status, expires_at, redeemed_by_tenant_id"
      )
      .eq("license_code", licenseCode)
      .maybeSingle();

    if (fetchError) {
      console.error("POST /api/license/redeem lookup error:", fetchError);
      return NextResponse.json(
        { error: "Failed to verify license code." },
        { status: 500 }
      );
    }

    if (!license) {
      return NextResponse.json(
        { error: "License code was not found." },
        { status: 404 }
      );
    }

    if (license.status !== "AVAILABLE") {
      return NextResponse.json(
        { error: `License code is ${license.status.toLowerCase()}.` },
        { status: 409 }
      );
    }

    if (license.expires_at && Date.parse(license.expires_at) <= Date.now()) {
      await db
        .from("subscription_licenses")
        .update({ status: "EXPIRED" })
        .eq("id", license.id)
        .eq("status", "AVAILABLE");

      return NextResponse.json(
        { error: "License code has expired." },
        { status: 410 }
      );
    }

    // 1. Server-side payment verification (public.payments -> Paystack fallback)
    let { data: payment } = await supabaseAdmin
      .from("payments")
      .select("id, reference, email, status, metadata, redeemed_at")
      .eq("reference", paymentReference)
      .maybeSingle();

    let paymentPaid = String(payment?.status || "").toLowerCase() === "success";
    let paymentEmail = String(payment?.email || "").trim().toLowerCase();
    let paymentMeta = (payment?.metadata || {}) as Record<string, unknown>;

    if (!paymentPaid) {
      const tx = await verifyPaystackPayment(paymentReference);
      if (tx?.paid) {
        paymentPaid = true;
        paymentEmail = tx.email || paymentEmail;
        paymentMeta = tx.metadata || paymentMeta;

        const { data: upserted } = await supabaseAdmin
          .from("payments")
          .upsert(
            {
              reference: paymentReference,
              email: tx.email || null,
              amount: tx.amount,
              currency: tx.currency,
              status: "success",
              gateway: "paystack",
              metadata: tx.metadata,
              created_at: tx.paidAt,
            },
            { onConflict: "reference" }
          )
          .select("id, reference, email, status, metadata, redeemed_at")
          .maybeSingle();

        if (upserted) payment = upserted;
      }
    }

    if (!paymentPaid || !payment) {
      return NextResponse.json(
        { error: "Payment has not been verified yet. Redemption is blocked." },
        { status: 402 }
      );
    }

    if (payment.redeemed_at) {
      return NextResponse.json(
        { error: "This payment reference has already been redeemed." },
        { status: 409 }
      );
    }

    const paidPlan = String(paymentMeta.plan || paymentMeta.plan_code || "")
      .trim()
      .toUpperCase();
    if (paidPlan && paidPlan !== String(license.plan_code).toUpperCase()) {
      return NextResponse.json(
        {
          error: `Payment is for ${paidPlan}, which does not match license plan ${license.plan_code}.`,
        },
        { status: 400 }
      );
    }

    // 2. Resolve authenticated user, or provision a new account for first-time activation
    let user = await resolveAuthenticatedUser(req);

    if (!user) {
      const ownerEmail = String(body.ownerEmail ?? body.contactEmail ?? "")
        .trim()
        .toLowerCase();
      const ownerPassword = String(body.ownerPassword ?? "");
      const ownerFullName = String(body.ownerFullName ?? "").trim();

      if (!ownerEmail || ownerPassword.length < 8) {
        return NextResponse.json(
          {
            error:
              "Authentication required to redeem a license. Sign in first, or provide an email and 8+ character password.",
          },
          { status: 401 }
        );
      }

      if (paymentEmail && ownerEmail !== paymentEmail) {
        return NextResponse.json(
          { error: "Owner email must match the paid Paystack receipt email." },
          { status: 403 }
        );
      }

      const { data: created, error: createErr } =
        await supabaseAdmin.auth.admin.createUser({
          email: ownerEmail,
          password: ownerPassword,
          email_confirm: true,
          user_metadata: ownerFullName ? { full_name: ownerFullName } : undefined,
        });

      if (createErr || !created.user) {
        return NextResponse.json(
          {
            error:
              createErr?.message ||
              "Could not create account. If you already have one, sign in first.",
          },
          { status: 400 }
        );
      }

      user = created.user;
    } else if (
      paymentEmail &&
      user.email &&
      user.email.trim().toLowerCase() !== paymentEmail
    ) {
      return NextResponse.json(
        { error: "Signed-in account email does not match the paid receipt." },
        { status: 403 }
      );
    }

    // 3. Resolve target tenant_id (existing membership -> request -> generated default)
    let tenantId = requestedTenantId || license.redeemed_by_tenant_id || "";

    if (!tenantId) {
      const { data: membership } = await db
        .from("tenant_memberships")
        .select("tenant_id")
        .eq("user_id", user.id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      tenantId = membership?.tenant_id || `ten_${user.id.slice(0, 8)}`;
    }

    const nowMs = Date.now();
    const renewalDays = Math.max(1, Number(license.renewal_days) || 30);
    const addedMs = renewalDays * 86_400_000;
    const redeemedAt = new Date(nowMs).toISOString();

    // 4. Claim the payment reference once so concurrent requests cannot double-redeem
    const { data: claimedPayment } = await supabaseAdmin
      .from("payments")
      .update({ redeemed_at: redeemedAt })
      .eq("id", payment.id)
      .is("redeemed_at", null)
      .select("id")
      .maybeSingle();

    if (!claimedPayment) {
      return NextResponse.json(
        { error: "This payment reference was just redeemed." },
        { status: 409 }
      );
    }

    // 5. Atomically claim the license so concurrent requests cannot double-redeem
    const { data: claimedLicense, error: claimError } = await db
      .from("subscription_licenses")
      .update({
        status: "REDEEMED",
        redeemed_by_tenant_id: tenantId,
        redeemed_by_user_id: user.id,
        redeemed_at: redeemedAt,
      })
      .eq("id", license.id)
      .eq("status", "AVAILABLE")
      .select(
        "id, license_code, plan_code, renewal_days, max_rooms, max_staff, unlimited_locations"
      )
      .maybeSingle();

    if (claimError || !claimedLicense) {
      await supabaseAdmin
        .from("payments")
        .update({ redeemed_at: null })
        .eq("id", payment.id);

      if (claimError) {
        console.error("POST /api/license/redeem claim error:", claimError);
        return NextResponse.json(
          { error: "Failed to redeem license code." },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { error: "License code was already redeemed." },
        { status: 409 }
      );
    }

    // 6. Create or extend hospitality.tenant_subscriptions
    const { data: existingSub, error: subFetchError } = await db
      .from("tenant_subscriptions")
      .select(
        "tenant_id, current_period_end, max_rooms, max_staff, unlimited_locations"
      )
      .eq("tenant_id", tenantId)
      .maybeSingle();

    if (subFetchError) {
      console.error("POST /api/license/redeem sub fetch error:", subFetchError);
      return NextResponse.json(
        { error: "Failed to load tenant subscription." },
        { status: 500 }
      );
    }

    const anchorMs = existingSub?.current_period_end
      ? Math.max(nowMs, Date.parse(existingSub.current_period_end) || nowMs)
      : nowMs;
    const nextPeriodEnd = new Date(anchorMs + addedMs).toISOString();

    if (existingSub) {
      const { error: subUpdateError } = await db
        .from("tenant_subscriptions")
        .update({
          status: "ACTIVE",
          plan_code: claimedLicense.plan_code,
          renewal_days: claimedLicense.renewal_days,
          max_rooms: Math.max(
            existingSub.max_rooms ?? 0,
            claimedLicense.max_rooms ?? 0
          ),
          max_staff: Math.max(
            existingSub.max_staff ?? 0,
            claimedLicense.max_staff ?? 0
          ),
          unlimited_locations:
            Boolean(existingSub.unlimited_locations) ||
            Boolean(claimedLicense.unlimited_locations),
          current_period_end: nextPeriodEnd,
        })
        .eq("tenant_id", tenantId);

      if (subUpdateError) {
        console.error(
          "POST /api/license/redeem sub update error:",
          subUpdateError
        );
        return NextResponse.json(
          { error: "License claimed, but failed to extend subscription." },
          { status: 500 }
        );
      }
    } else {
      const { error: subInsertError } = await db
        .from("tenant_subscriptions")
        .insert({
          tenant_id: tenantId,
          property_name: requestedPropertyName || `Property (${tenantId})`,
          custom_domain: requestedDomain,
          contact_email: (requestedContactEmail || user.email || "").toLowerCase(),
          plan_code: claimedLicense.plan_code,
          status: "ACTIVE",
          max_rooms: claimedLicense.max_rooms,
          max_staff: claimedLicense.max_staff,
          unlimited_locations: Boolean(claimedLicense.unlimited_locations),
          branches: requestedBranches.length ? requestedBranches : ["Main Branch"],
          renewal_days: claimedLicense.renewal_days,
          current_period_end: nextPeriodEnd,
        });

      if (subInsertError) {
        console.error(
          "POST /api/license/redeem sub insert error:",
          subInsertError
        );
        return NextResponse.json(
          { error: "License claimed, but failed to provision subscription." },
          { status: 500 }
        );
      }
    }

    // 7. Link user to tenant membership
    const { error: memberError } = await db.from("tenant_memberships").upsert(
      {
        tenant_id: tenantId,
        user_id: user.id,
        member_role: "OWNER",
      },
      { onConflict: "tenant_id,user_id" }
    );

    if (memberError) {
      console.error("POST /api/license/redeem membership error:", memberError);
    }

    // 8. Sync app_metadata claims server-side for RLS / JWT checks
    const existingAppMeta =
      (user.app_metadata as Record<string, unknown> | undefined) ?? {};
    await supabaseAdmin.auth.admin.updateUserById(user.id, {
      app_metadata: {
        ...existingAppMeta,
        tenant_id: tenantId,
        vertical: "hospitality",
      },
    });

    // 9. Record immutable audit log entry
    await db.from("audit_logs").insert({
      actor_user_id: user.id,
      actor_role: String(existingAppMeta.role ?? "OWNER"),
      tenant_id: tenantId,
      action: "LICENSE_REDEEMED",
      metadata: {
        license_code: claimedLicense.license_code,
        plan_code: claimedLicense.plan_code,
        payment_reference: paymentReference,
        payment_id: payment.id,
        renewal_days: claimedLicense.renewal_days,
        current_period_end: nextPeriodEnd,
      },
    });

    invalidateTenantContextCache(tenantId);

    return NextResponse.json({
      success: true,
      tenantId,
      planCode: claimedLicense.plan_code,
      paymentReference,
      status: "ACTIVE",
      currentPeriodEnd: nextPeriodEnd,
      message: "License redeemed and hospitality subscription activated.",
    });
  } catch (err) {
    console.error("POST /api/license/redeem unexpected error:", err);
    return NextResponse.json(
      { error: "Failed to redeem license." },
      { status: 500 }
    );
  }
}