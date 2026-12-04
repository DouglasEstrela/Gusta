-- Chama a Edge Function de envio a cada minuto.
do $cleanup$
declare
  v_job_id bigint;
begin
  for v_job_id in select jobid from cron.job where jobname = 'send-reminders' loop
    perform cron.unschedule(v_job_id);
  end loop;
end;
$cleanup$;

select cron.schedule(
  'send-reminders',
  '* * * * *',
  $job$
    select net.http_post(
      url := 'https://gqhdqiltdowcnmfnsaiz.supabase.co/functions/v1/send-reminders',
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-cron-secret', (select cron_secret from public.push_config where id = 1)
      ),
      body := '{}'::jsonb
    );
  $job$
);
