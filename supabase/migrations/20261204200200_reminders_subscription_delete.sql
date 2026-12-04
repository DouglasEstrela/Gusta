-- Permite remover somente assinaturas próprias, conforme a policy RLS.
grant delete on public.push_subscriptions to authenticated;
