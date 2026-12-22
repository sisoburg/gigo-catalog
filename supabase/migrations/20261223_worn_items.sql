-- WORN ("Behind the scenes") images are independent of pieces: they own their
-- files (under worn/ in the public "media" bucket) instead of pointing at a
-- piece's media row.
create table if not exists public.worn_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('photo', 'video')),
  path_thumbnail text,
  path_medium text,
  path_large text,
  path_video text,
  path_poster text,
  sort_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.worn_items enable row level security;

drop policy if exists "public reads visible worn items" on public.worn_items;
create policy "public reads visible worn items" on public.worn_items
  for select to anon, authenticated
  using (is_visible);

drop policy if exists "admin full access to worn_items" on public.worn_items;
create policy "admin full access to worn_items" on public.worn_items
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Carry over what was already curated (same files, now owned by WORN).
insert into public.worn_items (kind, path_thumbnail, path_medium, path_large, path_video, path_poster, sort_order, is_visible)
select m.kind, m.path_thumbnail, m.path_medium, m.path_large, m.path_video, m.path_poster, f.sort_order, f.is_visible
from public.filmstrip_items f
join public.media m on m.id = f.media_id
where not exists (select 1 from public.worn_items);
