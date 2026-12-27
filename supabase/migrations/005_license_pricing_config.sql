create table if not exists public.license_pricing_config (
  id text primary key default 'default',
  exchange_rate_ngn_per_usd numeric(12, 4) not null default 1600,
  auto_convert_from_usd boolean not null default true,
  tiers jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.license_pricing_config enable row level security;
revoke all on public.license_pricing_config from anon, authenticated;

-- Seed ONCE only if no row exists yet (safe across redeploys)
insert into public.license_pricing_config (id, exchange_rate_ngn_per_usd, auto_convert_from_usd, tiers)
values (
  'default',
  1600,
  true,
  '[
    {
      "id": "starter",
      "name": "Starter",
      "monthlyUsd": 5,
      "monthlyNgn": 25000,
      "yearlyDiscountPercent": 20,
      "description": "Ideal for clinics and small teams per workstation."
    },
    {
      "id": "pro",
      "name": "Pro",
      "monthlyUsd": 10,
      "monthlyNgn": 45000,
      "yearlyDiscountPercent": 20,
      "description": "Built for growing hospitals and multi-department workflows."
    },
    {
      "id": "enterprise",
      "name": "Enterprise",
      "monthlyUsd": 15,
      "monthlyNgn": 75000,
      "yearlyDiscountPercent": 20,
      "description": "Full-scale hospital network, custom integrations, and priority support."
    }
  ]'::jsonb
)
on conflict (id) do nothing;