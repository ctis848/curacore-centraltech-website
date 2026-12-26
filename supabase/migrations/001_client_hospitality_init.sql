create extension if not exists "pgcrypto";
create schema if not exists hospitality;

create table if not exists hospitality.property_config (
  tenant_id text primary key,
  property_name text not null,
  slug text not null unique,
  custom_domain text unique,
  primary_currency text not null default 'NGN' check (primary_currency in ('NGN','USD','EUR','GBP')),
  max_rooms int not null default 15 check (max_rooms > 0),
  max_staff int not null default 10 check (max_staff > 0),
  unlimited_locations boolean not null default false,
  entitlement_jwt_kid text,
  entitlement_expires_at timestamptz,
  status text not null default 'ACTIVE' check (status in ('TRIAL','ACTIVE','SUSPENDED','EXPIRED','CANCELLED')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists hospitality.branches (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references hospitality.property_config(tenant_id) on delete cascade,
  name text not null,
  city text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (tenant_id, name)
);

create table if not exists hospitality.room_types (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references hospitality.property_config(tenant_id) on delete cascade,
  code text not null,
  name text not null,
  base_rate_minor bigint not null check (base_rate_minor >= 0),
  currency text not null default 'NGN',
  max_occupancy int not null default 2,
  unique (tenant_id, code)
);

create table if not exists hospitality.rooms (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references hospitality.property_config(tenant_id) on delete cascade,
  branch_id uuid not null references hospitality.branches(id) on delete cascade,
  room_type_id uuid not null references hospitality.room_types(id) on delete restrict,
  room_number text not null,
  status text not null default 'AVAILABLE' check (status in ('AVAILABLE','OCCUPIED','CLEANING','MAINTENANCE','OUT_OF_SERVICE')),
  unique (tenant_id, branch_id, room_number)
);

create table if not exists hospitality.guests (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references hospitality.property_config(tenant_id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  document_ref text,
  created_at timestamptz not null default now()
);

create table if not exists hospitality.reservations (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references hospitality.property_config(tenant_id) on delete cascade,
  branch_id uuid not null references hospitality.branches(id) on delete restrict,
  room_id uuid references hospitality.rooms(id) on delete set null,
  guest_id uuid not null references hospitality.guests(id) on delete restrict,
  check_in_date date not null,
  check_out_date date not null check (check_out_date > check_in_date),
  status text not null default 'CONFIRMED' check (status in ('CONFIRMED','CHECKED_IN','CHECKED_OUT','CANCELLED','NO_SHOW')),
  created_at timestamptz not null default now()
);

create table if not exists hospitality.folios (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references hospitality.property_config(tenant_id) on delete cascade,
  reservation_id uuid not null references hospitality.reservations(id) on delete cascade,
  total_minor bigint not null default 0,
  paid_minor bigint not null default 0,
  currency text not null default 'NGN',
  status text not null default 'OPEN' check (status in ('OPEN','SETTLED','VOID')),
  updated_at timestamptz not null default now()
);

create table if not exists hospitality.staff_memberships (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null references hospitality.property_config(tenant_id) on delete cascade,
  user_id uuid not null,
  email text not null,
  role text not null check (role in ('OWNER','MANAGER','FRONT_DESK','HOUSEKEEPING','ACCOUNTANT')),
  status text not null default 'ACTIVE' check (status in ('ACTIVE','INVITED','SUSPENDED')),
  created_at timestamptz not null default now(),
  unique (tenant_id, user_id)
);

create table if not exists hospitality.audit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id text not null,
  actor_user_id uuid,
  action text not null,
  resource_type text not null,
  resource_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists hospitality.provisioning_jobs (
  id uuid primary key default gen_random_uuid(),
  idempotency_key text not null unique,
  tenant_id text not null,
  target_domain text not null,
  starter_ref text not null,
  state text not null check (state in ('PENDING_DB','DB_READY','DEPLOYING','ACTIVE','SUSPENDED','FAILED','ARCHIVED')),
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Quota enforcement triggers (fail-closed)
create or replace function hospitality.enforce_room_quota()
returns trigger language plpgsql as $$
declare
  v_max int;
  v_count int;
begin
  select max_rooms into v_max from hospitality.property_config where tenant_id = new.tenant_id;
  select count(*) into v_count from hospitality.rooms where tenant_id = new.tenant_id;
  if v_max is not null and v_count >= v_max then
    raise exception 'Room quota exceeded for tenant % (max %)', new.tenant_id, v_max;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_room_quota on hospitality.rooms;
create trigger trg_enforce_room_quota
before insert on hospitality.rooms
for each row execute function hospitality.enforce_room_quota();

create or replace function hospitality.enforce_staff_quota()
returns trigger language plpgsql as $$
declare
  v_max int;
  v_count int;
begin
  select max_staff into v_max from hospitality.property_config where tenant_id = new.tenant_id and status = 'ACTIVE';
  select count(*) into v_count from hospitality.staff_memberships where tenant_id = new.tenant_id and status <> 'SUSPENDED';
  if v_max is not null and v_count >= v_max then
    raise exception 'Staff quota exceeded for tenant % (max %)', new.tenant_id, v_max;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_staff_quota on hospitality.staff_memberships;
create trigger trg_enforce_staff_quota
before insert on hospitality.staff_memberships
for each row execute function hospitality.enforce_staff_quota();

-- Enable RLS & revoke anon on all operational tables
do $$
declare
  t text;
begin
  for t in select unnest(array[
    'property_config','branches','room_types','rooms','guests',
    'reservations','folios','staff_memberships','audit_logs','provisioning_jobs'
  ]) loop
    execute format('alter table hospitality.%I enable row level security;', t);
    execute format('revoke all on table hospitality.%I from anon;', t);
    execute format(
      'drop policy if exists tenant_isolation on hospitality.%I; create policy tenant_isolation on hospitality.%I for all to authenticated using (tenant_id = coalesce(auth.jwt() -> ''app_metadata'' ->> ''tenant_id'', '''')) with check (tenant_id = coalesce(auth.jwt() -> ''app_metadata'' ->> ''tenant_id'', ''''));',
      t, t
    );
  end loop;
end;
$$;