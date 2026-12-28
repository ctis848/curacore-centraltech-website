create schema if not exists hospitality;

create table if not exists hospitality.portal_access_ids (
  id uuid primary key default gen_random_uuid(),
  access_id text not null unique,
  payment_reference text not null unique,
  contact_email text not null,
  property_name text not null,
  plan_code text not null default 'STARTER',
  status text not null default 'ACTIVE',
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  last_verified_at timestamptz
);

create index if not exists idx_hospitality_portal_access_ids_email
  on hospitality.portal_access_ids (lower(contact_email));