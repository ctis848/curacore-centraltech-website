alter table public."User"
  add column if not exists permissions text[] not null default '{}'::text[],
  add column if not exists auth_user_id uuid;

create index if not exists idx_user_auth_user_id
  on public."User" (auth_user_id);