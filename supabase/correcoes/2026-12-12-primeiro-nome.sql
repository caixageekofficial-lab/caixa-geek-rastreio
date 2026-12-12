-- Mostra só o primeiro nome do cliente na página pública de rastreio.
-- Cole no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.
create or replace function public.rastrear(p_codigo text)
returns json
language sql stable security definer set search_path = ''
as $$
  select json_build_object(
    'codigo',  p.codigo,
    'produto', p.produto,
    'cliente', split_part(trim(p.cliente), ' ', 1),
    'eventos', coalesce((
      select json_agg(json_build_object(
               'mensagem', e.mensagem, 'etapa', e.etapa,
               'nota', e.nota, 'ocorrido_em', e.ocorrido_em)
             order by e.ocorrido_em desc, e.criado_em desc)
      from public.eventos e where e.pedido_id = p.id
    ), '[]'::json)
  )
  from public.pedidos p
  where p.codigo = upper(trim(p_codigo));
$$;
revoke all on function public.rastrear(text) from public;
grant execute on function public.rastrear(text) to anon, authenticated;
