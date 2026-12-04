-- Cria metas e marcos protegidos por usuário.
create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text null check (description is null or char_length(description) <= 2000),
  horizon text not null check (horizon in ('curto', 'medio', 'longo')),
  target_date date null,
  status text not null default 'active' check (status in ('active', 'done', 'archived')),
  completed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint goals_completed_at_matches_status check ((status = 'done') = (completed_at is not null))
);

create table public.goal_milestones (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  goal_id uuid not null references public.goals(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  done boolean not null default false,
  completed_at timestamptz null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint goal_milestones_completed_at_matches_done check (done = (completed_at is not null))
);

create index goals_user_status_horizon_idx on public.goals (user_id, status, horizon);
create index goal_milestones_goal_id_idx on public.goal_milestones (goal_id);
create index goal_milestones_user_id_idx on public.goal_milestones (user_id);

create trigger set_goals_updated_at before update on public.goals
for each row execute function public.set_updated_at();
create trigger set_goal_milestones_updated_at before update on public.goal_milestones
for each row execute function public.set_updated_at();

alter table public.goals enable row level security;
alter table public.goal_milestones enable row level security;

create policy "Usuário pode ler suas metas" on public.goals for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Usuário pode criar suas metas" on public.goals for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "Usuário pode atualizar suas metas" on public.goals for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Usuário pode excluir suas metas" on public.goals for delete to authenticated
using ((select auth.uid()) = user_id);

create policy "Usuário pode ler seus marcos" on public.goal_milestones for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Usuário pode criar seus marcos" on public.goal_milestones for insert to authenticated
with check (
  (select auth.uid()) = user_id and exists (
    select 1 from public.goals g where g.id = goal_id and g.user_id = (select auth.uid())
  )
);
create policy "Usuário pode atualizar seus marcos" on public.goal_milestones for update to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id and exists (
    select 1 from public.goals g where g.id = goal_id and g.user_id = (select auth.uid())
  )
);
create policy "Usuário pode excluir seus marcos" on public.goal_milestones for delete to authenticated
using ((select auth.uid()) = user_id);

revoke all on table public.goals, public.goal_milestones from anon, public;
grant select, insert, update, delete on table public.goals, public.goal_milestones to authenticated;