-- First-party, cookieless site measurement. No personal data columns exist by design.
begin;
create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) <= 40),
  path text not null check (char_length(path) <= 200),
  source text check (char_length(source) <= 60),
  item text check (char_length(item) <= 160),
  viewport text check (viewport in ('mobile','tablet','desktop')),
  lang text not null default 'en' check (lang in ('en','zh'))
);
create index if not exists site_events_created_name on public.site_events (created_at desc, name);
-- Only the server (service_role) writes or reads. No browser policies are created.
alter table public.site_events enable row level security;
revoke all on public.site_events from public, anon, authenticated;
grant select, insert on public.site_events to service_role;

create or replace function public.site_events_summary(p_days int default 30)
returns table (name text, item text, source text, viewport text, total bigint)
language sql stable security definer set search_path = public, pg_temp as $$
  select e.name, coalesce(e.item, e.path), e.source, e.viewport, count(*)
  from site_events e
  where e.created_at > now() - make_interval(days => least(greatest(p_days, 1), 365))
  group by 1, 2, 3, 4 order by 5 desc limit 500
$$;
revoke all on function public.site_events_summary(int) from public, anon, authenticated;
grant execute on function public.site_events_summary(int) to service_role;
commit;
