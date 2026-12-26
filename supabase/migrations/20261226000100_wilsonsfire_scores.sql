create table public.wilsonsfire_scores (
  run_id uuid primary key,
  player_name text not null check (player_name = btrim(player_name) and char_length(player_name) between 1 and 16 and player_name !~ '[[:cntrl:]]'),
  score integer not null check (score between 0 and 15000 and score % 10 = 0),
  created_at timestamptz not null default now()
);
alter table public.wilsonsfire_scores enable row level security;
revoke all on public.wilsonsfire_scores from public, anon, authenticated, service_role;
grant select, insert on public.wilsonsfire_scores to service_role;
create index wilsonsfire_scores_ranking on public.wilsonsfire_scores (score desc, created_at asc, run_id asc);

