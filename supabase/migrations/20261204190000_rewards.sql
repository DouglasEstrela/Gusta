-- Regras de XP e moedas mantidas pelo banco.
create table public.reward_rules (
  rule_key text primary key,
  description text not null,
  xp integer not null check (xp >= 0),
  coins integer not null check (coins >= 0),
  cap_group text not null,
  group_daily_xp_cap integer not null check (group_daily_xp_cap >= 0)
);

-- Livro-razão imutável de recompensas concedidas.
create table public.reward_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  rule_key text not null references public.reward_rules(rule_key),
  cap_group text not null,
  source_key text not null,
  description text not null,
  xp integer not null,
  coins integer not null,
  created_at timestamptz not null default now(),
  unique (user_id, cap_group, source_key)
);

-- Saldo agregado para leitura rápida.
create table public.user_rewards (
  user_id uuid primary key references auth.users(id) on delete cascade,
  total_xp bigint not null default 0 check (total_xp >= 0),
  coins integer not null default 0 check (coins >= 0),
  updated_at timestamptz not null default now()
);

comment on table public.reward_rules is 'Regras de XP, moedas e limites diários.';
comment on table public.reward_events is 'Livro-razão de recompensas concedidas; somente acréscimo.';
comment on table public.user_rewards is 'Saldo agregado de XP e moedas por usuário.';

insert into public.reward_rules
  (rule_key, description, xp, coins, cap_group, group_daily_xp_cap)
values
  ('task.fazer_agora', 'Tarefa concluída (Fazer agora)', 20, 5, 'task', 100),
  ('task.planejar', 'Tarefa concluída (Planejar)', 15, 4, 'task', 100),
  ('task.delegar', 'Tarefa concluída (Delegar)', 8, 2, 'task', 100),
  ('task.eliminar', 'Tarefa concluída (Eliminar)', 5, 1, 'task', 100),
  ('task.inbox', 'Tarefa concluída (sem quadrante)', 10, 2, 'task', 100),
  ('milestone', 'Marco de meta concluído', 15, 3, 'milestone', 60),
  ('goal', 'Meta concluída', 60, 15, 'goal', 120),
  ('habit', 'Hábito cumprido', 5, 1, 'habit', 40),
  ('selfcare', 'Autocuidado registrado', 5, 1, 'selfcare', 20),
  ('diary', 'Entrada de diário escrita', 10, 2, 'diary', 10);

create index reward_events_user_created_at_idx
  on public.reward_events (user_id, created_at desc);

alter table public.reward_rules enable row level security;
alter table public.reward_events enable row level security;
alter table public.user_rewards enable row level security;

create policy "Regras de recompensa legíveis por usuários autenticados"
  on public.reward_rules for select to authenticated using (true);
create policy "Usuário lê suas recompensas"
  on public.reward_events for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Usuário lê seu saldo de recompensas"
  on public.user_rewards for select to authenticated
  using ((select auth.uid()) = user_id);

revoke all privileges on table public.reward_rules, public.reward_events, public.user_rewards
  from public, anon, authenticated;
grant select on table public.reward_rules, public.reward_events, public.user_rewards
  to authenticated;

-- Concede somente o XP que cabe no teto local do grupo.
create function public.award_reward(
  p_user uuid,
  p_rule text,
  p_source_key text,
  p_description text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rule public.reward_rules%rowtype;
  v_timezone text;
  v_today date;
  v_day_start timestamptz;
  v_day_end timestamptz;
  v_today_xp bigint;
  v_awarded_xp integer;
  v_event_id uuid;
begin
  select * into v_rule
  from public.reward_rules r
  where r.rule_key = p_rule;
  if not found then
    return;
  end if;

  select coalesce(p.timezone, 'America/Sao_Paulo') into v_timezone
  from public.profiles p
  where p.id = p_user;
  if not found then
    v_timezone := 'America/Sao_Paulo';
  end if;

  begin
    v_today := pg_catalog.timezone(v_timezone, pg_catalog.now())::date;
  exception when invalid_parameter_value then
    v_timezone := 'America/Sao_Paulo';
    v_today := pg_catalog.timezone(v_timezone, pg_catalog.now())::date;
  end;
  v_day_start := v_today::timestamp at time zone v_timezone;
  v_day_end := (v_today + 1)::timestamp at time zone v_timezone;

  -- Serializa o cálculo para impedir que ações simultâneas excedam o teto.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_user::text || ':' || v_rule.cap_group, 0)
  );

  select coalesce(sum(e.xp), 0) into v_today_xp
  from public.reward_events e
  where e.user_id = p_user
    and e.cap_group = v_rule.cap_group
    and e.created_at >= v_day_start
    and e.created_at < v_day_end;

  v_awarded_xp := least(
    v_rule.xp,
    greatest(0, v_rule.group_daily_xp_cap - v_today_xp)::integer
  );
  if v_awarded_xp <= 0 then
    return;
  end if;

  insert into public.reward_events
    (user_id, rule_key, cap_group, source_key, description, xp, coins)
  values
    (p_user, v_rule.rule_key, v_rule.cap_group, p_source_key,
     coalesce(nullif(pg_catalog.btrim(p_description), ''), v_rule.description),
     v_awarded_xp, v_rule.coins)
  on conflict (user_id, cap_group, source_key) do nothing
  returning id into v_event_id;

  if v_event_id is null then
    return;
  end if;

  insert into public.user_rewards (user_id, total_xp, coins, updated_at)
  values (p_user, v_awarded_xp, v_rule.coins, pg_catalog.now())
  on conflict (user_id) do update
    set total_xp = public.user_rewards.total_xp + excluded.total_xp,
        coins = public.user_rewards.coins + excluded.coins,
        updated_at = excluded.updated_at;
end;
$$;

revoke all on function public.award_reward(uuid, text, text, text)
  from public, anon, authenticated;

create function public.reward_task_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rule text;
begin
  if new.status = 'done' and
     (tg_op = 'INSERT' or old.status is distinct from 'done') then
    v_rule := case new.quadrant
      when 'fazer_agora' then 'task.fazer_agora'
      when 'planejar' then 'task.planejar'
      when 'delegar' then 'task.delegar'
      when 'eliminar' then 'task.eliminar'
      else 'task.inbox'
    end;
    begin
      perform public.award_reward(
        new.user_id, v_rule, new.id::text,
        'Tarefa concluída: ' || pg_catalog.left(new.title, 80)
      );
    exception when others then
      raise warning 'Falha ao conceder recompensa de tarefa %: %', new.id, sqlerrm;
    end;
  end if;
  return new;
end;
$$;

create function public.reward_milestone_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.done and (tg_op = 'INSERT' or old.done is distinct from true) then
    begin
      perform public.award_reward(
        new.user_id, 'milestone', new.id::text,
        'Marco de meta concluído: ' || pg_catalog.left(new.title, 80)
      );
    exception when others then
      raise warning 'Falha ao conceder recompensa de marco %: %', new.id, sqlerrm;
    end;
  end if;
  return new;
end;
$$;

create function public.reward_goal_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'done' and old.status is distinct from 'done' then
    begin
      perform public.award_reward(
        new.user_id, 'goal', new.id::text,
        'Meta concluída: ' || pg_catalog.left(new.title, 80)
      );
    exception when others then
      raise warning 'Falha ao conceder recompensa de meta %: %', new.id, sqlerrm;
    end;
  end if;
  return new;
end;
$$;

create function public.reward_habit_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_timezone text;
  v_today date;
begin
  select coalesce(p.timezone, 'America/Sao_Paulo') into v_timezone
  from public.profiles p where p.id = new.user_id;
  if not found then v_timezone := 'America/Sao_Paulo'; end if;
  begin
    v_today := pg_catalog.timezone(v_timezone, pg_catalog.now())::date;
  exception when invalid_parameter_value then
    v_timezone := 'America/Sao_Paulo';
    v_today := pg_catalog.timezone(v_timezone, pg_catalog.now())::date;
  end;
  if new.day = v_today then
    begin
      perform public.award_reward(
        new.user_id, 'habit', new.habit_id::text || ':' || new.day::text,
        'Hábito cumprido'
      );
    exception when others then
      raise warning 'Falha ao conceder recompensa de hábito %: %', new.habit_id, sqlerrm;
    end;
  end if;
  return new;
end;
$$;

create function public.reward_selfcare_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_timezone text;
  v_today date;
begin
  select coalesce(p.timezone, 'America/Sao_Paulo') into v_timezone
  from public.profiles p where p.id = new.user_id;
  if not found then v_timezone := 'America/Sao_Paulo'; end if;
  begin
    v_today := pg_catalog.timezone(v_timezone, pg_catalog.now())::date;
  exception when invalid_parameter_value then
    v_timezone := 'America/Sao_Paulo';
    v_today := pg_catalog.timezone(v_timezone, pg_catalog.now())::date;
  end;
  if new.day = v_today then
    begin
      perform public.award_reward(
        new.user_id, 'selfcare', new.day::text || ':' || new.kind,
        'Autocuidado registrado: ' || new.kind
      );
    exception when others then
      raise warning 'Falha ao conceder recompensa de autocuidado %: %', new.id, sqlerrm;
    end;
  end if;
  return new;
end;
$$;

create function public.reward_diary_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_timezone text;
  v_today date;
begin
  select coalesce(p.timezone, 'America/Sao_Paulo') into v_timezone
  from public.profiles p where p.id = new.user_id;
  if not found then v_timezone := 'America/Sao_Paulo'; end if;
  begin
    v_today := pg_catalog.timezone(v_timezone, pg_catalog.now())::date;
  exception when invalid_parameter_value then
    v_timezone := 'America/Sao_Paulo';
    v_today := pg_catalog.timezone(v_timezone, pg_catalog.now())::date;
  end;
  if new.day = v_today then
    begin
      perform public.award_reward(
        new.user_id, 'diary', new.day::text,
        'Entrada de diário escrita'
      );
    exception when others then
      raise warning 'Falha ao conceder recompensa de diário %: %', new.id, sqlerrm;
    end;
  end if;
  return new;
end;
$$;

revoke all on function public.reward_task_trigger() from public, anon, authenticated;
revoke all on function public.reward_milestone_trigger() from public, anon, authenticated;
revoke all on function public.reward_goal_trigger() from public, anon, authenticated;
revoke all on function public.reward_habit_trigger() from public, anon, authenticated;
revoke all on function public.reward_selfcare_trigger() from public, anon, authenticated;
revoke all on function public.reward_diary_trigger() from public, anon, authenticated;

create trigger award_task_reward
  after insert or update of status on public.tasks
  for each row execute function public.reward_task_trigger();
create trigger award_milestone_reward
  after insert or update of done on public.goal_milestones
  for each row execute function public.reward_milestone_trigger();
create trigger award_goal_reward
  after update of status on public.goals
  for each row execute function public.reward_goal_trigger();
create trigger award_habit_reward
  after insert on public.habit_checkins
  for each row execute function public.reward_habit_trigger();
create trigger award_selfcare_reward
  after insert or update on public.selfcare_logs
  for each row execute function public.reward_selfcare_trigger();
create trigger award_diary_reward
  after insert or update on public.diary_entries
  for each row execute function public.reward_diary_trigger();
