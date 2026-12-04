-- COALESCE is PostgreSQL syntax and cannot be qualified by schema.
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
    pg_catalog.split_part(coalesce(new.email, ''), '@', 1),
    80
  );

  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(metadata_name, ''), nullif(email_name, ''), 'Usuário'));

  return new;
end;
$$;
