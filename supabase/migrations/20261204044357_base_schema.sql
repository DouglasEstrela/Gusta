-- Perfil criado junto com cada conta.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (pg_catalog.char_length(display_name) between 1 and 80),
  timezone text not null default 'America/Sao_Paulo',
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "profiles_select_own"
on public.profiles for select to authenticated
using ((select auth.uid()) = id);

create policy "profiles_update_own"
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

revoke all on table public.profiles from anon;
revoke insert, delete on table public.profiles from authenticated;
grant select, update on table public.profiles to authenticated;

-- Cria o perfil sem permitir acesso aos metadados de Auth pelo cliente.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadata_name text;
  email_name text;
begin
  metadata_name := pg_catalog.left(
    pg_catalog.btrim(new.raw_user_meta_data ->> 'display_name'),
    80
  );
  email_name := pg_catalog.left(
    pg_catalog.split_part(pg_catalog.coalesce(new.email, ''), '@', 1),
    80
  );

  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(metadata_name, ''), nullif(email_name, ''), 'Usuário'));

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
