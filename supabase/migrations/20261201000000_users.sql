-- UC-01 Register (FR-01): the `users` table. Additive only.
-- One row per account. user_id equals auth.users.id. No password column (Supabase Auth keeps it).
-- Only the backend (secret key) reads or writes this table.

create table public.users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
  phone_e164 text not null constraint users_phone_e164_key unique check (phone_e164 ~ '^\+60[0-9]{9,10}$'),
  estimated_monthly_income_sen bigint check (estimated_monthly_income_sen >= 0),
  account_status text not null default 'active' check (account_status in ('active', 'suspended')),
  current_workspace text not null default 'personal' check (current_workspace in ('personal', 'merchant')),
  last_active_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Email is unique ignoring case.
create unique index users_email_lower_key on public.users (lower(email));

create function public.set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger users_set_updated_at
before update on public.users
for each row execute function public.set_updated_at();

-- No policies: the app never reads this table directly. The backend uses the secret key, which bypasses RLS.
alter table public.users enable row level security;
revoke all on public.users from anon, authenticated;
