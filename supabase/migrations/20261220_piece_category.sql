-- Which row of the collection a piece belongs to (rings, necklaces, earrings,
-- bracelets). Set in /admin; empty falls back to the list in src/lib/categories.ts.
alter table public.pieces add column if not exists category text;
