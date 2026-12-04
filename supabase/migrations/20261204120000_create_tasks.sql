-- Classifica tarefas e mantém a propriedade vinculada à conta autenticada.
create type public.task_quadrant as enum (
  'fazer_agora',
  'planejar',
  'delegar',
  'eliminar'
);

create type public.task_status as enum ('pending', 'done');

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  notes text check (notes is null or char_length(notes) <= 2000),
  quadrant public.task_quadrant,
  status public.task_status not null default 'pending',
  due_date date,
  due_time time,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_due_time_requires_date check (due_time is null or due_date is not null),
  constraint tasks_completed_at_matches_status check (
    (status = 'done' and completed_at is not null)
    or (status = 'pending' and completed_at is null)
  )
);

create index tasks_user_status_quadrant_idx
  on public.tasks (user_id, status, quadrant);

create index tasks_user_due_date_pending_idx
  on public.tasks (user_id, due_date)
  where status = 'pending';

create trigger set_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

alter table public.tasks enable row level security;

create policy "Users can select their tasks"
  on public.tasks for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their tasks"
  on public.tasks for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their tasks"
  on public.tasks for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their tasks"
  on public.tasks for delete to authenticated
  using ((select auth.uid()) = user_id);

revoke all on table public.tasks from anon, public;
grant select, insert, update, delete on table public.tasks to authenticated;
