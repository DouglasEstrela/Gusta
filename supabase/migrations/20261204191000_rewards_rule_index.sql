-- Acelera a leitura da regra ligada a cada evento.
create index reward_events_rule_key_idx
  on public.reward_events (rule_key);
