alter table public.wilsonsfire_scores drop constraint wilsonsfire_scores_player_name_check,
 add constraint wilsonsfire_scores_player_name_check check (player_name=btrim(player_name) and char_length(player_name) between 1 and 18 and player_name !~ '[[:cntrl:]]'),
 drop constraint wilsonsfire_scores_score_check,
 add constraint wilsonsfire_scores_score_check check (score between 0 and 25000 and score % 10=0);
