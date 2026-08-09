-- Run this once in Supabase: Dashboard -> SQL Editor -> New Query -> paste -> Run

create table if not exists movies (
    tmdb_id       integer primary key,
    title         text not null,
    overview      text,
    release_date  date,
    runtime       integer,
    vote_average  numeric(3,1),
    popularity    numeric(10,2),
    poster_path   text,
    genres        jsonb default '[]',
    directors     jsonb default '[]',
    cast          jsonb default '[]',
    keywords      jsonb default '[]',
    created_at    timestamp default now()
);

-- speeds up title search and genre lookups
create index if not exists idx_movies_title on movies (title);
create index if not exists idx_movies_genres on movies using gin (genres);

-- Row Level Security: required by Supabase, but we want anyone to be able
-- to READ movie data (this app has no private movie data, just public info)
alter table movies enable row level security;

create policy "Allow public read access"
on movies for select
using (true);