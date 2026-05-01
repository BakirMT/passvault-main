create extension if not exists "pgcrypto";

create table if not exists public.vault_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  site_name text not null,
  site_url text,
  username text,
  email text,
  password text not null,
  category text not null default 'Work',
  tags text[] not null default '{}',
  notes text,
  totp_secret text,
  custom_fields jsonb not null default '[]'::jsonb,
  is_favorite boolean not null default false,
  last_updated timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists vault_entries_user_id_idx on public.vault_entries(user_id);
create index if not exists vault_entries_last_updated_idx on public.vault_entries(last_updated desc);

alter table public.vault_entries enable row level security;

drop policy if exists "vault_entries_select_own" on public.vault_entries;
create policy "vault_entries_select_own"
on public.vault_entries for select
using (auth.uid() = user_id);

drop policy if exists "vault_entries_insert_own" on public.vault_entries;
create policy "vault_entries_insert_own"
on public.vault_entries for insert
with check (auth.uid() = user_id);

drop policy if exists "vault_entries_update_own" on public.vault_entries;
create policy "vault_entries_update_own"
on public.vault_entries for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "vault_entries_delete_own" on public.vault_entries;
create policy "vault_entries_delete_own"
on public.vault_entries for delete
using (auth.uid() = user_id);

-- RPC function to allow users to securely delete their own account
create or replace function public.delete_user()
returns void
language sql
security definer
as $$
  delete from auth.users where id = auth.uid();
$$;

