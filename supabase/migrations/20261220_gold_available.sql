-- Most pieces come in silver or gold; a few are silver only (untick in /admin).
alter table public.pieces add column if not exists gold_available boolean not null default true;
