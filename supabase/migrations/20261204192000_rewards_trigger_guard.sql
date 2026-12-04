-- Separa INSERT de UPDATE antes de consultar OLD.
create or replace function public.reward_task_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_rule text;
  v_should_award boolean := false;
begin
  if new.status = 'done' then
    if tg_op = 'INSERT' then
      v_should_award := true;
    else
      v_should_award := old.status is distinct from 'done';
    end if;
  end if;

  if v_should_award then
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

create or replace function public.reward_milestone_trigger()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_should_award boolean := false;
begin
  if new.done then
    if tg_op = 'INSERT' then
      v_should_award := true;
    else
      v_should_award := old.done is distinct from true;
    end if;
  end if;

  if v_should_award then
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
