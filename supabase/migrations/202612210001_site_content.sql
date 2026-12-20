-- Site content (prices) editable from admin-pricing.html.
-- Public pages READ the 'pricing' row; only the Super Admin (role = owner) can WRITE it.
-- Does not alter existing tables.

create table if not exists public.site_content (
  key         text primary key,
  value       jsonb not null,
  version     integer not null default 1,
  updated_by  uuid references auth.users(id),
  updated_at  timestamptz not null default now()
);

create table if not exists public.site_content_history (
  id          bigserial primary key,
  key         text not null,
  value       jsonb not null,
  version     integer,
  changed_by  uuid,
  changed_at  timestamptz not null default now()
);

alter table public.site_content enable row level security;
alter table public.site_content_history enable row level security;

-- Anyone (the public website) can read content.
drop policy if exists site_content_read on public.site_content;
create policy site_content_read on public.site_content
  for select to anon, authenticated using (true);

-- Only the active Super Admin (role = owner) can create or change content.
drop policy if exists site_content_insert on public.site_content;
create policy site_content_insert on public.site_content
  for insert to authenticated
  with check (exists (select 1 from public.admin_users a
    where a.user_id = auth.uid() and a.active = true and a.role = 'owner'));

drop policy if exists site_content_update on public.site_content;
create policy site_content_update on public.site_content
  for update to authenticated
  using (exists (select 1 from public.admin_users a
    where a.user_id = auth.uid() and a.active = true and a.role = 'owner'))
  with check (exists (select 1 from public.admin_users a
    where a.user_id = auth.uid() and a.active = true and a.role = 'owner'));

-- Only the Super Admin can read the change history.
drop policy if exists site_content_history_read on public.site_content_history;
create policy site_content_history_read on public.site_content_history
  for select to authenticated
  using (exists (select 1 from public.admin_users a
    where a.user_id = auth.uid() and a.active = true and a.role = 'owner'));

-- Stamp version/author and keep a history row on every save.
create or replace function public.site_content_stamp() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    new.version := old.version + 1;
  end if;
  new.updated_by := auth.uid();
  new.updated_at := now();
  return new;
end $$;

create or replace function public.site_content_log() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.site_content_history(key, value, version, changed_by)
  values (new.key, new.value, new.version, new.updated_by);
  return new;
end $$;

drop trigger if exists site_content_stamp_trg on public.site_content;
create trigger site_content_stamp_trg before insert or update on public.site_content
  for each row execute function public.site_content_stamp();

drop trigger if exists site_content_log_trg on public.site_content;
create trigger site_content_log_trg after insert or update on public.site_content
  for each row execute function public.site_content_log();
