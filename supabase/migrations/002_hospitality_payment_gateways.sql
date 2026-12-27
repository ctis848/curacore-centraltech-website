create extension if not exists pgcrypto;

create table if not exists hospitality.payment_gateway_configs (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null,
  provider text not null check (provider in ('paystack', 'flutterwave', 'stripe', 'manual')),
  mode text not null default 'test' check (mode in ('test', 'live')),
  is_enabled boolean not null default false,
  is_default boolean not null default false,
  public_key text,
  encrypted_secret_key text,
  encrypted_webhook_secret text,
  supported_currencies text[] not null default array['NGN'],
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tenant_id, provider)
);

create unique index if not exists uq_hospitality_default_gateway
  on hospitality.payment_gateway_configs (tenant_id)
  where is_default = true and is_enabled = true;

create table if not exists hospitality.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null,
  booking_id text not null,
  provider text not null check (provider in ('paystack', 'flutterwave', 'stripe', 'manual')),
  mode text not null default 'test' check (mode in ('test', 'live')),
  reference text not null,
  provider_event_id text,
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  checkout_url text,
  raw_payload jsonb not null default '{}'::jsonb,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, reference)
);

create index if not exists idx_hospitality_tx_tenant_booking
  on hospitality.payment_transactions (tenant_id, booking_id);

create or replace function hospitality.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_pgc_updated_at on hospitality.payment_gateway_configs;
create trigger trg_pgc_updated_at
  before update on hospitality.payment_gateway_configs
  for each row execute function hospitality.set_updated_at();

drop trigger if exists trg_ptx_updated_at on hospitality.payment_transactions;
create trigger trg_ptx_updated_at
  before update on hospitality.payment_transactions
  for each row execute function hospitality.set_updated_at();

alter table hospitality.payment_gateway_configs enable row level security;
alter table hospitality.payment_transactions enable row level security;

revoke all on hospitality.payment_gateway_configs from anon, authenticated;
revoke all on hospitality.payment_transactions from anon, authenticated;