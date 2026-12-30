-- Main photo of each category on the home page, chosen in /admin (Categories):
-- { "rings": "<media id>", … }. A category that is missing here, or whose photo
-- was deleted, shows the default from src/lib/artDirection.ts.
-- The existing site_settings policies cover it: anyone reads, only admins write.
alter table public.site_settings add column if not exists category_covers jsonb not null default '{}'::jsonb;
