-- Cria compromissos e séries semanais por usuário.
create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 200),
  description text null check (description is null or char_length(description) <= 2000),
  location text null check (location is null or char_length(location) <= 200),
  category text not null default 'outro' check (category in ('aula', 'prova', 'trabalho', 'pessoal', 'outro')),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at >= starts_at),
  all_day boolean not null default false,
  timezone text not null,
  recurrence text not null default 'none' check (recurrence in ('none', 'weekly')),
  recurrence_weekdays smallint[] null,
  recurrence_until date null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_weekly_days_check check (
    (recurrence = 'weekly' and recurrence_weekdays is not null and cardinality(recurrence_weekdays) > 0 and recurrence_weekdays <@ array[0, 1, 2, 3, 4, 5, 6]::smallint[])
    or (recurrence = 'none' and recurrence_weekdays is null)
  )
);

comment on table public.events is 'Compromissos e séries semanais do usuário.';
comment on column public.events.recurrence_weekdays is 'Dias da semana: domingo 0 até sábado 6.';
comment on column public.events.timezone is 'Fuso horário usado para criar o compromisso.';

create index events_user_starts_at_idx on public.events (user_id, starts_at);
create index events_weekly_user_idx on public.events (user_id) where recurrence = 'weekly';

create trigger set_events_updated_at
before update on public.events
for each row execute function public.set_updated_at();

alter table public.events enable row level security;

create policy "Usuário pode ler seus compromissos"
on public.events for select to authenticated
using ((select auth.uid()) = user_id);

create policy "Usuário pode criar seus compromissos"
on public.events for insert to authenticated
with check ((select auth.uid()) = user_id);

create policy "Usuário pode atualizar seus compromissos"
on public.events for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy "Usuário pode excluir seus compromissos"
on public.events for delete to authenticated
using ((select auth.uid()) = user_id);

revoke all on table public.events from anon;
grant select, insert, update, delete on table public.events to authenticated;
