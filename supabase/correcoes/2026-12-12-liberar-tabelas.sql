-- Correção: "Não foi possível carregar os pedidos" / "Não foi possível salvar".
-- Projetos novos do Supabase não liberam as tabelas para o site automaticamente.
-- Cole no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.pedidos, public.eventos to authenticated;
revoke all on public.pedidos, public.eventos, public.admins from anon;
revoke all on public.admins from authenticated;
