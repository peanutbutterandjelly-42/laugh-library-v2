-- Laugh Library v2 — who can change or remove laughs
--
-- Uploaders (no accounts): each upload gets a secret "owner token" that stays
-- in the uploader's browser. The database stores only its SHA-256 hash. With
-- the token, an uploader can make their laugh public, or delete it while it's
-- still private. Once a laugh is public, only the site owner can remove it.
--
-- Site owner: signs in with an emailed magic link. Emails listed in
-- public.admins can remove any laugh.
--
-- Safe to run more than once.

create extension if not exists pgcrypto with schema extensions;

alter table public.laughs add column if not exists owner_token_hash text;

-- The old policy let anyone soft-delete any laugh
drop policy if exists "Anyone can soft-delete their laugh" on public.laughs;

-- Site owners. RLS is on with no policies, so this list can't be read or
-- changed through the public API.
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;
insert into public.admins (email) values ('janethefrayne@gmail.com') on conflict do nothing;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where email = lower(auth.jwt() ->> 'email')
  );
$$;

-- Uploader: make your own laugh public
create or replace function public.set_laugh_public(laugh_id uuid, owner_token text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  updated_count integer;
begin
  update public.laughs
     set is_public = true
   where id = laugh_id
     and owner_token_hash = encode(digest(owner_token, 'sha256'), 'hex')
     and deleted_at is null;
  get diagnostics updated_count = row_count;
  return updated_count > 0;
end;
$$;

-- Uploader: delete your own laugh, only while it's private
create or replace function public.delete_my_laugh(laugh_id uuid, owner_token text)
returns boolean
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  updated_count integer;
begin
  update public.laughs
     set deleted_at = now(),
         deleted_by_user = true
   where id = laugh_id
     and owner_token_hash = encode(digest(owner_token, 'sha256'), 'hex')
     and is_public = false
     and deleted_at is null;
  get diagnostics updated_count = row_count;
  return updated_count > 0;
end;
$$;

-- Site owner: remove any laugh from the site (reversible in the Table Editor
-- by setting moderation_status back to 'active')
create or replace function public.admin_remove_laugh(laugh_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  updated_count integer;
begin
  if not public.is_admin() then
    raise exception 'Only the site owner can remove laughs';
  end if;
  update public.laughs
     set moderation_status = 'removed'
   where id = laugh_id
     and moderation_status <> 'removed';
  get diagnostics updated_count = row_count;
  return updated_count > 0;
end;
$$;

revoke all on function public.is_admin() from public;
revoke all on function public.set_laugh_public(uuid, text) from public;
revoke all on function public.delete_my_laugh(uuid, text) from public;
revoke all on function public.admin_remove_laugh(uuid) from public;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.set_laugh_public(uuid, text) to anon, authenticated;
grant execute on function public.delete_my_laugh(uuid, text) to anon, authenticated;
grant execute on function public.admin_remove_laugh(uuid) to authenticated;
