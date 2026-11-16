-- Fechner demo version board: where the team picks a version and argues about it.
-- Target project: fechner-site-staging (drprysmycdtfsvrnftka), next to the interview tables.
-- Not applied yet. Run it once in the SQL editor (or as migration "version_board"), then keep this file as the record.
--
-- Same shape as interview/supabase.sql: RLS on with no policies, table privileges revoked from the API roles,
-- and every read and write goes through a function that checks the team passphrase
-- (the one already stored in public.interview_team_secret).
--   version_board(secret)                      everything: one current pick per person, and the comment stream
--   version_pick(secret, name, pick, reason)   set or change my pick; one row per name
--   version_comment(secret, name, ver, body)   add a comment, optionally about one version

create table public.version_picks (
  name        text primary key check (length(name) between 1 and 24),
  pick        text not null check (pick in ('base', 'group', 'care', 'both')),
  reason      text not null default '' check (length(reason) <= 400),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.version_picks enable row level security;
revoke all on public.version_picks from anon, authenticated;

create table public.version_comments (
  id          bigint generated always as identity primary key,
  name        text not null check (length(name) between 1 and 24),
  ver         text check (ver in ('base', 'group', 'care', 'both')),
  body        text not null check (length(body) between 1 and 1000),
  created_at  timestamptz not null default now()
);
alter table public.version_comments enable row level security;
revoke all on public.version_comments from anon, authenticated;

create or replace function public.version_team_ok(p_secret text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.interview_team_secret
    where secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex')
  );
$$;

create or replace function public.version_board(p_secret text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.version_team_ok(p_secret) then
    perform pg_sleep(1);
    raise exception 'unauthorized';
  end if;
  return jsonb_build_object(
    'picks', coalesce((select jsonb_agg(to_jsonb(p) order by p.updated_at desc) from public.version_picks p), '[]'::jsonb),
    'comments', coalesce((select jsonb_agg(to_jsonb(c) order by c.created_at desc) from (select * from public.version_comments order by created_at desc limit 300) c), '[]'::jsonb)
  );
end
$$;

create or replace function public.version_pick(p_secret text, p_name text, p_pick text, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.version_team_ok(p_secret) then
    perform pg_sleep(1);
    raise exception 'unauthorized';
  end if;
  insert into public.version_picks (name, pick, reason)
  values (trim(p_name), p_pick, coalesce(trim(p_reason), ''))
  on conflict (name) do update set pick = excluded.pick, reason = excluded.reason, updated_at = now();
end
$$;

create or replace function public.version_comment(p_secret text, p_name text, p_ver text, p_body text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.version_team_ok(p_secret) then
    perform pg_sleep(1);
    raise exception 'unauthorized';
  end if;
  -- cheap flood guard: this board is for a handful of teammates
  if (select count(*) from public.version_comments where created_at > now() - interval '1 hour') > 200 then
    raise exception 'too many comments, try later';
  end if;
  insert into public.version_comments (name, ver, body)
  values (trim(p_name), nullif(p_ver, ''), trim(p_body));
end
$$;

-- Supabase's default privileges grant EXECUTE on new public functions to anon and authenticated directly.
-- Revoking from public alone would leave this helper callable as an instant passphrase oracle (no pg_sleep),
-- and that passphrase also opens interview_list. Only the three functions below are granted back.
revoke all on function public.version_team_ok(text) from public, anon, authenticated;
revoke all on function public.version_board(text) from public, anon, authenticated;
revoke all on function public.version_pick(text, text, text, text) from public, anon, authenticated;
revoke all on function public.version_comment(text, text, text, text) from public, anon, authenticated;
grant execute on function public.version_board(text) to anon, authenticated;
grant execute on function public.version_pick(text, text, text, text) to anon, authenticated;
grant execute on function public.version_comment(text, text, text, text) to anon, authenticated;
