create table if not exists public.licenses (
  id uuid primary key default gen_random_uuid(),
  license_key text not null unique,
  company_name text,
  company_id text,
  product_name text not null default 'CentralCore EMR',
  seat_limit integer not null default 1 check (seat_limit >= 1),
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'REVOKED', 'EXPIRED')),
  issued_from_request_id text,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.license_activations (
  id uuid primary key default gen_random_uuid(),
  license_id uuid not null references public.licenses(id) on delete cascade,
  machine_fingerprint text not null,
  machine_label text,
  app_version text,
  state text not null default 'ACTIVE' check (state in ('ACTIVE', 'RELEASED', 'CRASH_REPLACED')),
  activated_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  released_at timestamptz,
  replaced_by_activation_id uuid references public.license_activations(id)
);

create index if not exists idx_license_activations_license_state
  on public.license_activations (license_id, state);

create index if not exists idx_license_activations_fingerprint
  on public.license_activations (machine_fingerprint);

alter table public.licenses enable row level security;
alter table public.license_activations enable row level security;

revoke all on public.licenses from anon, authenticated;
revoke all on public.license_activations from anon, authenticated;

-- Atomic crash-transfer approval: preserves old machine history and binds replacement key
create or replace function public.approve_license_transfer(
  p_request_id text,
  p_new_license_key text,
  p_notes text default null,
  p_processed_by text default null
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_req record;
  v_license_id uuid;
  v_new_act_id uuid;
begin
  select *
  into v_req
  from public."LicenseRequest"
  where id = p_request_id
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'error', 'Transfer request not found.');
  end if;

  update public."LicenseRequest"
  set
    "licenseKey" = p_new_license_key,
    status = 'APPROVED',
    notes = coalesce(nullif(p_notes, ''), notes),
    "processedAt" = now(),
    "processedBy" = coalesce(p_processed_by, "processedBy")
  where id = p_request_id;

  if v_req."licenseKey" is not null and length(trim(v_req."licenseKey")) > 0 then
    select id into v_license_id
    from public.licenses
    where license_key = v_req."licenseKey"
    for update;
  end if;

  if v_license_id is not null then
    update public.licenses
    set
      license_key = p_new_license_key,
      status = 'ACTIVE',
      updated_at = now()
    where id = v_license_id;

    insert into public.license_activations (
      license_id,
      machine_fingerprint,
      machine_label,
      state
    )
    values (
      v_license_id,
      coalesce(v_req."requestKey", 'pending-replacement'),
      'Transferred replacement machine',
      'ACTIVE'
    )
    returning id into v_new_act_id;

    update public.license_activations
    set
      state = 'CRASH_REPLACED',
      released_at = now(),
      replaced_by_activation_id = v_new_act_id
    where license_id = v_license_id
      and state = 'ACTIVE'
      and id <> v_new_act_id;
  else
    insert into public.licenses (
      license_key,
      company_name,
      product_name,
      seat_limit,
      status,
      issued_from_request_id
    )
    values (
      p_new_license_key,
      v_req."companyName",
      coalesce(v_req."productName", 'CentralCore EMR'),
      1,
      'ACTIVE',
      p_request_id
    )
    returning id into v_license_id;
  end if;

  return jsonb_build_object(
    'ok', true,
    'licenseId', v_license_id,
    'licenseKey', p_new_license_key
  );
end;
$$;

notify pgrst, 'reload schema';