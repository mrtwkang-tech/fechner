-- Fechner patient interview questionnaire (self-serve web form): storage.
-- Target project: fechner-site-staging (drprysmycdtfsvrnftka).
-- Applied there on 2026-11-05 as migration "interview_responses". Kept here as the record; do not run it twice.
--
-- Browsers never touch the tables directly: RLS is on with no policies and all table
-- privileges are revoked from the API roles. All access goes through three functions.
--   interview_start(id, token, meta)   the form creates its row after consent
--   interview_save(id, token, data)    the form saves answers; only the holder of the token can
--   interview_list(secret)             the team page reads everything with the team passphrase
--
-- The team passphrase is set. The current one is in interview/.team-passphrase (git-ignored, local only).
-- To change it, run this with your own phrase:
--   insert into public.interview_team_secret (secret_hash)
--   values (encode(sha256(convert_to('PUT-THE-TEAM-PASSPHRASE-HERE', 'UTF8')), 'hex'))
--   on conflict (id) do update set secret_hash = excluded.secret_hash;

create table public.interview_responses (
  id          uuid primary key,
  token_hash  text not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  status      text not null default 'started' check (status in ('started', 'stopped', 'done')),
  segment     text,
  answers     jsonb not null default '{}'::jsonb,
  path        jsonb not null default '[]'::jsonb,
  contact     jsonb,
  meta        jsonb not null default '{}'::jsonb
);
alter table public.interview_responses enable row level security;
revoke all on public.interview_responses from anon, authenticated;

create table public.interview_team_secret (
  id          int primary key default 1 check (id = 1),
  secret_hash text not null
);
alter table public.interview_team_secret enable row level security;
revoke all on public.interview_team_secret from anon, authenticated;

create or replace function public.interview_start(p_id uuid, p_token text, p_meta jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_token is null or length(p_token) < 16 or length(p_token) > 200 then
    raise exception 'bad token';
  end if;
  if pg_column_size(coalesce(p_meta, '{}'::jsonb)) > 4000 then
    raise exception 'meta too large';
  end if;
  -- cheap flood guard: this form is for a few dozen interviewees
  if (select count(*) from public.interview_responses where created_at > now() - interval '1 hour') > 300 then
    raise exception 'too many new responses, try later';
  end if;
  insert into public.interview_responses (id, token_hash, meta)
  values (p_id, encode(sha256(convert_to(p_token, 'UTF8')), 'hex'), coalesce(p_meta, '{}'::jsonb))
  on conflict (id) do nothing;
end
$$;

create or replace function public.interview_save(p_id uuid, p_token text, p_data jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if pg_column_size(p_data) > 200000 then
    raise exception 'payload too large';
  end if;
  update public.interview_responses set
    answers    = coalesce(p_data -> 'answers', answers),
    path       = coalesce(p_data -> 'path', path),
    segment    = coalesce(p_data ->> 'segment', segment),
    status     = coalesce(p_data ->> 'status', status),
    contact    = case when p_data ? 'contact' then nullif(p_data -> 'contact', 'null'::jsonb) else contact end,
    updated_at = now()
  where id = p_id
    and token_hash = encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
  if not found then
    raise exception 'response not found';
  end if;
end
$$;

create or replace function public.interview_list(p_secret text)
returns setof jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.interview_team_secret
    where secret_hash = encode(sha256(convert_to(coalesce(p_secret, ''), 'UTF8')), 'hex')
  ) then
    perform pg_sleep(1);
    raise exception 'unauthorized';
  end if;
  return query
    select to_jsonb(r) - 'token_hash'
    from public.interview_responses r
    order by r.created_at desc;
end
$$;

revoke all on function public.interview_start(uuid, text, jsonb) from public;
revoke all on function public.interview_save(uuid, text, jsonb) from public;
revoke all on function public.interview_list(text) from public;
grant execute on function public.interview_start(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.interview_save(uuid, text, jsonb) to anon, authenticated;
grant execute on function public.interview_list(text) to anon, authenticated;
