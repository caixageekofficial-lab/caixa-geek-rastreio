-- =====================================================================
--  CaixaGeek Rastreio: estrutura do banco de dados (Supabase)
--  Cole TUDO isto no "SQL Editor" do Supabase e clique em "Run".
--  Pode rodar de novo sem problema: ele não apaga dados existentes.
-- =====================================================================

-- 1) Quem pode entrar no painel ------------------------------------------
-- Só e-mails listados aqui conseguem ver e editar pedidos.
create table if not exists public.admins (
  email text primary key
);

-- 2) Pedidos -------------------------------------------------------------
create table if not exists public.pedidos (
  id         uuid primary key default gen_random_uuid(),
  cliente    text not null check (length(trim(cliente)) > 0),
  produto    text not null check (length(trim(produto)) > 0),
  codigo     text not null unique check (codigo ~ '^BR[0-9]{9}CG$'),
  codigo_real text,  -- código real da transportadora: só a equipe vê, nunca aparece para o cliente
  criado_em  timestamptz not null default now()
);
-- Para quem já tinha a tabela antes do campo "código real".
alter table public.pedidos add column if not exists codigo_real text;

-- 3) Eventos (cada atualização do rastreio) ------------------------------
--   mensagem: o texto que o cliente lê
--   etapa: 0 Pedido criado, 1 Em preparação, 2 Em trânsito,
--          3 Saiu para entrega, 4 Entregue (controla a barra de progresso)
create table if not exists public.eventos (
  id           uuid primary key default gen_random_uuid(),
  pedido_id    uuid not null references public.pedidos(id) on delete cascade,
  mensagem     text not null check (length(trim(mensagem)) > 0),
  etapa        smallint not null default 0 check (etapa between 0 and 4),
  nota         text,
  ocorrido_em  timestamptz not null default now(),
  criado_em    timestamptz not null default now()
);

-- Ajuste para quem já tinha rodado a primeira versão deste arquivo.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'eventos' and column_name = 'status') then
    alter table public.eventos drop constraint if exists eventos_status_check;
    alter table public.eventos rename column status to mensagem;
    alter table public.eventos add column if not exists etapa smallint not null default 0 check (etapa between 0 and 4);
    update public.eventos set etapa = case mensagem
      when 'Postado' then 1
      when 'Em trânsito' then 2 when 'Chegou na unidade de entrega' then 2
      when 'Saiu para entrega' then 3 when 'Entrega não realizada' then 3
      when 'Entregue' then 4 else 0 end;
  end if;
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'eventos' and column_name = 'local') then
    -- junta o local antigo dentro da mensagem antes de apagar a coluna
    update public.eventos set mensagem = mensagem || ': ' || local where coalesce(local, '') <> '';
    alter table public.eventos drop column local;
  end if;
end $$;

create index if not exists eventos_pedido_idx on public.eventos (pedido_id, ocorrido_em desc);

-- 4) Regras de segurança --------------------------------------------------
create or replace function public.eh_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.eh_admin() from public;
grant execute on function public.eh_admin() to authenticated;

alter table public.admins  enable row level security;
alter table public.pedidos enable row level security;
alter table public.eventos enable row level security;

drop policy if exists "admins gerenciam pedidos" on public.pedidos;
create policy "admins gerenciam pedidos" on public.pedidos
  for all to authenticated
  using (public.eh_admin()) with check (public.eh_admin());

drop policy if exists "admins gerenciam eventos" on public.eventos;
create policy "admins gerenciam eventos" on public.eventos
  for all to authenticated
  using (public.eh_admin()) with check (public.eh_admin());
-- Permissões de acesso pela API do site.
-- Projetos novos do Supabase não liberam mais as tabelas sozinhos, então
-- liberamos aqui: só usuários logados (e, pelas regras acima, só admins)
-- mexem em pedidos e eventos. Visitantes não têm acesso direto a nada.
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.pedidos, public.eventos to authenticated;
revoke all on public.pedidos, public.eventos, public.admins from anon;
revoke all on public.admins from authenticated;

-- A tabela "admins" fica sem regras: ninguém lê ou muda ela pelo site,
-- só aqui pelo painel do Supabase.

-- 5) Consulta pública do rastreio -----------------------------------------
-- O cliente só consegue ver UM pedido, e só se souber o código exato.
-- Do nome, só aparece a primeira palavra (ex.: "Mariana").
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

-- =====================================================================
--  ÚLTIMO PASSO: troque o e-mail abaixo pelo e-mail da equipe
--  (o mesmo que você vai cadastrar em Authentication > Users).
--  Para liberar mais pessoas, repita a linha com outro e-mail.
-- =====================================================================
insert into public.admins (email) values ('seu-email@exemplo.com')
  on conflict do nothing;
