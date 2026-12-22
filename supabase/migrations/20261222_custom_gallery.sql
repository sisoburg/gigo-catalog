-- Photos of customers wearing their custom pieces, shown on the home page and
-- managed in /admin/custom. Files live in the existing public "media" bucket
-- under custom/ (the admin-only write policies there already cover them).
create table if not exists public.custom_gallery (
  id uuid primary key default gen_random_uuid(),
  path_thumb text not null,
  path_large text not null,
  caption_en text not null default '',
  caption_he text not null default '',
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.custom_gallery enable row level security;

drop policy if exists "public reads visible custom gallery" on public.custom_gallery;
create policy "public reads visible custom gallery" on public.custom_gallery
  for select to anon, authenticated
  using (is_visible);

drop policy if exists "admin full access to custom_gallery" on public.custom_gallery;
create policy "admin full access to custom_gallery" on public.custom_gallery
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
