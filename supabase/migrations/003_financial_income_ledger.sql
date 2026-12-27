create table if not exists public.financial_income_ledger (
  id uuid primary key default gen_random_uuid(),
  product_line text not null check (product_line in ('EMR', 'HOSPITALITY')),
  revenue_type text not null check (revenue_type in ('LICENSE', 'REGISTRATION', 'RENEWAL', 'ADDON', 'REFUND')),
  tenant_id text,
  customer_name text,
  customer_email text,
  plan_code text,
  license_code text,
  provider text not null,                 -- 'paystack' | 'flutterwave' | 'stripe' | 'manual'
  reference text not null unique,
  amount_minor bigint not null,           -- negative for refunds
  currency text not null default 'NGN',
  status text not null default 'paid' check (status in ('paid', 'refunded')),
  paid_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_fin_ledger_product_paid
  on public.financial_income_ledger (product_line, paid_at desc);

create index if not exists idx_fin_ledger_currency_paid
  on public.financial_income_ledger (currency, paid_at desc);

alter table public.financial_income_ledger enable row level security;

-- Admin-only access: deny anon and regular authenticated users
revoke all on public.financial_income_ledger from anon, authenticated;