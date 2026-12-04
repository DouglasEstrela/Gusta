-- Autoriza o gatilho autenticado a calcular as recorrências sem efeitos colaterais.
grant execute on function public.next_occurrence(timestamptz, text, text, timestamptz) to authenticated;
