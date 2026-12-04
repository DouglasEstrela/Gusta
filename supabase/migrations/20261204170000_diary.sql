-- Cria entradas diárias privadas do diário.
create table public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  day date not null,
  content text not null check (char_length(btrim(content)) between 1 and 10000),
  mood smallint null check (mood between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint diary_entries_user_day_unique unique (user_id, day)
);

create index diary_entries_user_day_idx on public.diary_entries (user_id, day desc);

create trigger set_diary_entries_updated_at before update on public.diary_entries
for each row execute function public.set_updated_at();

alter table public.diary_entries enable row level security;

create policy "Usuário pode ler suas entradas" on public.diary_entries for select to authenticated
using ((select auth.uid()) = user_id);
create policy "Usuário pode criar suas entradas" on public.diary_entries for insert to authenticated
with check ((select auth.uid()) = user_id);
create policy "Usuário pode atualizar suas entradas" on public.diary_entries for update to authenticated
using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Usuário pode excluir suas entradas" on public.diary_entries for delete to authenticated
using ((select auth.uid()) = user_id);

revoke all on table public.diary_entries from anon, public;
grant select, insert, update, delete on table public.diary_entries to authenticated;
