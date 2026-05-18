-- Laugh Library v2 — initial schema

create table if not exists public.laughs (
  id                  uuid          primary key default gen_random_uuid(),
  audio_url           text          not null,
  gif_url             text,
  duration            integer,
  title               text,
  is_public           boolean       not null default true,
  location_latitude   numeric,
  location_longitude  numeric,
  location_city       text,
  location_country    text,
  moderation_status   text          not null default 'active'
                        check (moderation_status in ('active', 'flagged', 'removed')),
  deleted_at          timestamptz,
  deleted_by_user     boolean       not null default false,
  created_at          timestamptz   not null default now(),
  updated_at          timestamptz   not null default now()
);

-- indexes for common query patterns
create index idx_laughs_public_active
  on public.laughs (created_at desc)
  where is_public = true
    and moderation_status = 'active'
    and deleted_at is null
    and deleted_by_user = false;

create index idx_laughs_map
  on public.laughs (location_latitude, location_longitude)
  where is_public = true
    and moderation_status = 'active'
    and deleted_at is null
    and deleted_by_user = false
    and location_latitude is not null;

-- auto-update updated_at
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger laughs_updated_at
  before update on public.laughs
  for each row execute function public.handle_updated_at();

-- Row Level Security
alter table public.laughs enable row level security;

-- Anyone can read public, active, non-deleted laughs
create policy "Public can read public laughs"
  on public.laughs for select
  using (
    is_public = true
    and moderation_status = 'active'
    and deleted_at is null
    and deleted_by_user = false
  );

-- Anyone can insert (anonymous uploads — add auth check here when auth is added)
create policy "Anyone can upload a laugh"
  on public.laughs for insert
  with check (true);

-- Soft delete: only allow marking as deleted/private, not real deletion
create policy "Anyone can soft-delete their laugh"
  on public.laughs for update
  using (deleted_at is null and deleted_by_user = false)
  with check (
    deleted_by_user = true
    or is_public = false
  );

-- Supabase Storage: create a public bucket called 'laughs'
-- Run this once in the Supabase dashboard Storage tab, or via CLI:
--   supabase storage create laughs --public
