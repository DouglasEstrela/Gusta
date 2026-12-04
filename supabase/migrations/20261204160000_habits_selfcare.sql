-- Cria hábitos, marcações diárias e registros de autocuidado.
create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null check (char_length(btrim(title)) between 1 and 100),
  weekdays smallint[] not null default '{0,1,2,3,4,5,6}',
  status text not null default 'active' check (status in ('active', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint habits_weekdays_valid check (
    cardinality(weekdays) > 0 and weekdays <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[]
  )
);

create table public.habit_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  habit_id uuid not null references public.habits(id) on delete cascade,
  day date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint habit_checkins_habit_day_unique unique (habit_id, day)
);

create table public.selfcare_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  day date not null,
  kind text not null check (kind in ('sono', 'descanso', 'alimentacao', 'exercicio')),
  amount numeric null check (amount between 0 and 1440),
  quality smallint null check (quality between 1 and 5),
  notes text null check (notes is null or char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint selfcare_logs_user_day_kind_unique unique (user_id, day, kind)
);

create index habits_user_status_idx on public.habits (user_id, status);
create index habit_checkins_user_day_idx on public.habit_checkins (user_id, day);

create trigger set_habits_updated_at before update on public.habits
for each row execute function public.set_updated_at();
create trigger set_habit_checkins_updated_at before update on public.habit_checkins
for each row execute function public.set_updated_at();
create trigger set_selfcare_logs_updated_at before update on public.selfcare_logs
for each row execute function public.set_updated_at();

alter table public.habits enable row level security;
alter table public.habit_checkins enable row level security;
alter table public.selfcare_logs enable row level security;

create policy "Usuário pode ler seus hábitos" on public.habits for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Usuário pode criar seus hábitos" on public.habits for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "Usuário pode atualizar seus hábitos" on public.habits for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Usuário pode excluir seus hábitos" on public.habits for delete to authenticated
using ((select auth.uid()) = user_id);

create policy "Usuário pode ler suas marcações" on public.habit_checkins for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Usuário pode criar suas marcações" on public.habit_checkins for insert to authenticated
with check (
  (select auth.uid()) = user_id and exists (
    select 1 from public.habits h where h.id = habit_id and h.user_id = (select auth.uid())
  )
);
create policy "Usuário pode atualizar suas marcações" on public.habit_checkins for update to authenticated
using ((select auth.uid()) = user_id)
with check (
  (select auth.uid()) = user_id and exists (
    select 1 from public.habits h where h.id = habit_id and h.user_id = (select auth.uid())
  )
);
create policy "Usuário pode excluir suas marcações" on public.habit_checkins for delete to authenticated
using ((select auth.uid()) = user_id);

create policy "Usuário pode ler seus registros de autocuidado" on public.selfcare_logs for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Usuário pode criar seus registros de autocuidado" on public.selfcare_logs for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "Usuário pode atualizar seus registros de autocuidado" on public.selfcare_logs for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Usuário pode excluir seus registros de autocuidado" on public.selfcare_logs for delete to authenticated
using ((select auth.uid()) = user_id);

revoke all on table public.habits, public.habit_checkins, public.selfcare_logs from anon, public;
grant select, insert, update, delete on table public.habits, public.habit_checkins, public.selfcare_logs to authenticated;