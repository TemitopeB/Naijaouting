-- NaijaOuting visitor counter for the admin dashboard.
-- Run once in Supabase: SQL Editor -> New query -> paste all of this -> Run.
--
-- What it stores: only daily totals, never who visited. One row per day per counter, e.g.
--   v            visitors (each browser counted once a day)
--   pv           page opens
--   ret          returning visitors
--   dev:phone / dev:desktop
--   city:lagos   people who chose a city to browse
--   ev:<event>   event opened
--   tk:<event>   ticket or registration link clicked
-- Anyone can add 1 to a counter (that's how visits are counted); only admins can read them.

create table if not exists public.daily_stats (
  day date not null,
  k   text not null,
  n   bigint not null default 0,
  primary key (day, k)
);
alter table public.daily_stats enable row level security;

drop policy if exists "admins read stats" on public.daily_stats;
create policy "admins read stats" on public.daily_stats
  for select using (public.is_admin());

create or replace function public.hit(ks text[]) returns void
language plpgsql security definer set search_path = public as $$
declare
  key_ text;   -- not "k": that is also a column name, which made every insert fail ("k is ambiguous")
  d date := (now() at time zone 'Africa/Lagos')::date;
begin
  if ks is null or coalesce(array_length(ks, 1), 0) = 0 or array_length(ks, 1) > 12 then
    return;
  end if;
  foreach key_ in array ks loop
    if key_ ~ '^(v|pv|ret|dev:(phone|desktop)|city:[a-z0-9-]{1,40}|ev:[a-z0-9-]{1,100}|tk:[a-z0-9-]{1,100})$' then
      -- a new counter is only started while the day has fewer than 3,000, so a script sending
      -- made-up event names can't fill the database; existing counters keep counting
      if exists (select 1 from public.daily_stats where day = d and k = key_)
         or (select count(*) from public.daily_stats where day = d) < 3000 then
        insert into public.daily_stats as s (day, k, n) values (d, key_, 1)
        on conflict (day, k) do update set n = s.n + 1;
      end if;
    end if;
  end loop;
end $$;

revoke all on function public.hit(text[]) from public;
grant execute on function public.hit(text[]) to anon, authenticated;
