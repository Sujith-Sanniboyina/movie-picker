-- Run in the Supabase SQL Editor. movie_id is a placeholder: rename to match your data.

create table public.ratings (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  movie_id bigint not null,
  rating smallint not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  primary key (user_id, movie_id)
);

create table public.watchlist (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  movie_id bigint not null,
  created_at timestamptz not null default now(),
  primary key (user_id, movie_id)
);

alter table public.ratings enable row level security;
alter table public.watchlist enable row level security;

create policy "own ratings" on public.ratings
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "own watchlist" on public.watchlist
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.ratings, public.watchlist from anon;
grant select, insert, update, delete on public.ratings, public.watchlist to authenticated;
