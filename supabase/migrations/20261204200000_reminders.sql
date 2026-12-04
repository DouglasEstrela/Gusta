-- Agendamento seguro de lembretes e assinaturas push.
create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net;

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  remind_at timestamptz not null,
  timezone text not null,
  repeat text not null default 'none' check (repeat in ('none', 'daily', 'weekly')),
  active boolean not null default true,
  next_fire_at timestamptz,
  last_fired_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reminder_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  reminder_id uuid null references public.reminders(id) on delete set null,
  title text not null,
  fired_at timestamptz not null default now(),
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text check (user_agent is null or char_length(user_agent) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.push_config (
  id integer primary key check (id = 1),
  vapid_public text not null,
  vapid_private text not null,
  vapid_subject text not null,
  cron_secret text not null
);

create index reminders_next_fire_idx on public.reminders (next_fire_at) where active;
create index reminder_events_user_fired_idx on public.reminder_events (user_id, fired_at desc);
create index reminder_events_unread_idx on public.reminder_events (user_id) where read_at is null;
create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

alter table public.reminders enable row level security;
alter table public.reminder_events enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.push_config enable row level security;

create policy reminders_owner_all on public.reminders for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy reminder_events_owner_select on public.reminder_events for select to authenticated
using ((select auth.uid()) = user_id);
create policy reminder_events_owner_update on public.reminder_events for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy push_subscriptions_owner_all on public.push_subscriptions for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

revoke all on public.reminders, public.reminder_events, public.push_subscriptions, public.push_config from anon;
revoke all on public.reminders, public.reminder_events, public.push_subscriptions, public.push_config from authenticated;
grant select on public.reminders, public.reminder_events, public.push_subscriptions to authenticated;
grant insert (title, remind_at, timezone, repeat, active), update (title, remind_at, timezone, repeat, active) on public.reminders to authenticated;
grant update (read_at) on public.reminder_events to authenticated;
grant insert (endpoint, p256dh, auth, user_agent), update (p256dh, auth, user_agent) on public.push_subscriptions to authenticated;
grant all on public.reminders, public.reminder_events, public.push_subscriptions, public.push_config to service_role;

create or replace function public.next_occurrence(
  p_base timestamptz,
  p_repeat text,
  p_tz text,
  p_after timestamptz
) returns timestamptz
language plpgsql
stable
set search_path = ''
as $function$
declare
  v_base_local timestamp without time zone;
  v_after_local timestamp without time zone;
  v_days integer;
  v_periods integer;
  v_candidate timestamptz;
begin
  if p_repeat not in ('daily', 'weekly') then
    return null;
  end if;

  if p_base > p_after then
    return p_base;
  end if;

  v_days := case p_repeat when 'daily' then 1 else 7 end;
  v_base_local := p_base at time zone p_tz;
  v_after_local := p_after at time zone p_tz;
  v_periods := greatest(1, floor(extract(epoch from (v_after_local - v_base_local)) / (v_days * 86400))::integer + 1);

  loop
    v_candidate := (v_base_local + make_interval(days => v_periods * v_days)) at time zone p_tz;
    if v_candidate > p_after then
      return v_candidate;
    end if;
    v_periods := v_periods + 1;
  end loop;
end;
$function$;

create or replace function public.set_reminder_next_fire()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  if not new.active then
    new.next_fire_at := null;
  elsif tg_op = 'INSERT' then
    if new.remind_at > now() then
      new.next_fire_at := new.remind_at;
    else
      new.next_fire_at := public.next_occurrence(new.remind_at, new.repeat, new.timezone, now());
    end if;
  elsif new.next_fire_at is null
     or new.remind_at is distinct from old.remind_at
     or new.repeat is distinct from old.repeat
     or new.active is distinct from old.active then
    if new.remind_at > now() then
      new.next_fire_at := new.remind_at;
    else
      new.next_fire_at := public.next_occurrence(new.remind_at, new.repeat, new.timezone, now());
    end if;
  end if;
  return new;
end;
$function$;

create trigger reminders_set_next_fire
before insert or update of remind_at, repeat, active on public.reminders
for each row execute function public.set_reminder_next_fire();
create trigger reminders_set_updated_at before update on public.reminders
for each row execute function public.set_updated_at();
create trigger reminder_events_set_updated_at before update on public.reminder_events
for each row execute function public.set_updated_at();
create trigger push_subscriptions_set_updated_at before update on public.push_subscriptions
for each row execute function public.set_updated_at();

create or replace function public.claim_due_reminders(p_limit integer default 100)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_reminder record;
  v_event_id uuid;
  v_now timestamptz;
  v_items jsonb := '[]'::jsonb;
  v_subscriptions jsonb;
begin
  for v_reminder in
    select r.id, r.user_id, r.title, r.remind_at, r.timezone, r.repeat
    from public.reminders as r
    where r.active and r.next_fire_at <= pg_catalog.now()
    order by r.next_fire_at
    limit greatest(1, least(coalesce(p_limit, 100), 100))
    for update skip locked
  loop
    v_now := pg_catalog.now();
    insert into public.reminder_events (user_id, reminder_id, title, fired_at)
    values (v_reminder.user_id, v_reminder.id, v_reminder.title, v_now)
    returning id into v_event_id;

    if v_reminder.repeat = 'none' then
      update public.reminders
      set active = false, next_fire_at = null, last_fired_at = v_now, updated_at = v_now
      where id = v_reminder.id;
    else
      update public.reminders
      set next_fire_at = public.next_occurrence(v_reminder.remind_at, v_reminder.repeat, v_reminder.timezone, v_now),
          last_fired_at = v_now,
          updated_at = v_now
      where id = v_reminder.id;
    end if;

    select coalesce(
      pg_catalog.jsonb_agg(pg_catalog.jsonb_build_object(
        'id', s.id, 'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth
      )), '[]'::jsonb
    ) into v_subscriptions
    from public.push_subscriptions as s
    where s.user_id = v_reminder.user_id;

    v_items := v_items || pg_catalog.jsonb_build_array(pg_catalog.jsonb_build_object(
      'event_id', v_event_id,
      'user_id', v_reminder.user_id,
      'title', v_reminder.title,
      'subscriptions', v_subscriptions
    ));
  end loop;
  return v_items;
end;
$function$;

create or replace function public.get_push_config()
returns jsonb
language sql
security definer
set search_path = ''
as $function$
  select pg_catalog.jsonb_build_object(
    'vapid_public', c.vapid_public,
    'vapid_private', c.vapid_private,
    'vapid_subject', c.vapid_subject,
    'cron_secret', c.cron_secret
  )
  from public.push_config as c
  where c.id = 1
$function$;

-- Reatribui endpoints únicos à sessão autenticada atual.
create or replace function public.save_push_subscription(
  p_endpoint text,
  p_p256dh text,
  p_auth text,
  p_user_agent text
) returns text
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then return 'not_authenticated'; end if;
  insert into public.push_subscriptions (user_id, endpoint, p256dh, auth, user_agent)
  values (v_user_id, p_endpoint, p_p256dh, p_auth, p_user_agent)
  on conflict (endpoint) do update set
    user_id = excluded.user_id,
    p256dh = excluded.p256dh,
    auth = excluded.auth,
    user_agent = excluded.user_agent,
    updated_at = pg_catalog.now();
  return 'ok';
end;
$function$;

revoke all on function public.next_occurrence(timestamptz, text, text, timestamptz) from public, anon, authenticated;
revoke all on function public.set_reminder_next_fire() from public, anon, authenticated;
revoke all on function public.claim_due_reminders(integer) from public, anon, authenticated;
revoke all on function public.get_push_config() from public, anon, authenticated;
revoke all on function public.save_push_subscription(text, text, text, text) from public, anon;
grant execute on function public.claim_due_reminders(integer), public.get_push_config() to service_role;
grant execute on function public.save_push_subscription(text, text, text, text) to authenticated;
