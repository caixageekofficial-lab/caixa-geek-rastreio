-- Adiciona o campo "Código real de rastreio" nos pedidos (só a equipe vê).
-- O cliente nunca vê esse código: a página de rastreio continua mostrando só
-- código CaixaGeek, produto, primeiro nome e atualizações.
-- Cole no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.
alter table public.pedidos add column if not exists codigo_real text;

-- Permissões (as mesmas de antes, repetidas para garantir que a coluna nova fica liberada para o painel).
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.pedidos, public.eventos to authenticated;
revoke all on public.pedidos, public.eventos, public.admins from anon;
revoke all on public.admins from authenticated;
