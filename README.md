# CaixaGeek | Site de rastreio

Site onde o cliente digita o código (ex.: `BR482915732CG`) e vê onde está o pedido,
e um **painel da equipe** (`/painel`) para cadastrar pedidos e publicar cada atualização
de localização à mão.

- **Página do cliente:** `/` (também aceita link direto: `/?codigo=BR482915732CG`)
- **Painel da equipe:** `/painel` (precisa de login)

Feito com Next.js (site), Supabase (banco de dados + login) e Vercel (hospedagem).

---

## Como colocar no ar (passo a passo, sem precisar programar)

### 1. Criar o banco no Supabase

1. Entre em <https://supabase.com> e clique em **Start your project** (pode entrar com o GitHub).
2. Clique em **New project**. Dê o nome `caixageek-rastreio`, crie uma senha do banco
   (guarde num lugar seguro, não precisa mandar para ninguém) e em **Region** escolha
   **South America (São Paulo)**. Clique em **Create new project** e espere uns 2 minutos.
3. No menu da esquerda, clique em **SQL Editor** e depois em **New query**.
4. Abra o arquivo [`supabase/schema.sql`](supabase/schema.sql) aqui no GitHub, copie tudo
   e cole no editor.
5. **Na última linha**, troque `seu-email@exemplo.com` pelo e-mail que a equipe vai usar
   para entrar no painel. Clique em **Run**. Deve aparecer "Success".

### 2. Criar o login da equipe

1. No menu da esquerda, clique em **Authentication** → **Users**.
2. Clique em **Add user** → **Create new user**. Coloque o **mesmo e-mail** do passo anterior,
   uma senha forte e deixe marcado **Auto Confirm User**. Clique em **Create user**.
3. Ainda em **Authentication**, abra **Sign In / Providers** e **desligue**
   "Allow new users to sign up". Assim ninguém de fora consegue criar conta.

> Para liberar outra pessoa da equipe: crie o usuário dela (passo 2) e rode no SQL Editor
> `insert into public.admins (email) values ('email-da-pessoa@...');`

### 3. Publicar na Vercel

1. Entre em <https://vercel.com> com o GitHub da loja.
2. Clique em **Add New…** → **Project** e escolha **caixa-geek-rastreio** → **Import**.
3. Abra **Environment Variables** e adicione as duas variáveis abaixo. Os valores estão no
   Supabase: clique no botão **Connect** no topo do projeto (ou em
   **Project Settings** → **API Keys** / **Data API**).

   | Name | Onde achar no Supabase |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL (`https://….supabase.co`) |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (começa com `sb_publishable_`) |

   ⚠️ **Nunca** use a *secret key* nem a *service_role key*. O site não precisa delas.

4. Clique em **Deploy**. Em 1 ou 2 minutos a Vercel mostra o endereço do site.

### 4. (Depois) Endereço próprio

Na Vercel, em **Settings** → **Domains**, adicione algo como `rastreio.caixageek.com.br`.
A Vercel mostra o registro DNS que precisa ser criado onde o domínio foi comprado.

---

## Como usar o painel

1. Acesse `/painel` e entre com o e-mail e a senha da equipe.
2. **Novo pedido:** nome do cliente + produto (+ **código real de rastreio**, opcional, só a
   equipe vê) → **Gerar código** → **Salvar pedido**.
   Copie o código e mande para o cliente.
   O sistema já publica sozinho a primeira atualização: "Seu pedido foi criado".
3. **Atualizar rastreio:** na lista, clique no botão do pedido e escolha uma das mensagens
   prontas (preparação, processamento logístico, transporte, entrega). O formato padrão é
   `[Barueri - SP] Objeto em trânsito, por favor, aguarde.`: o campo **Local** já vem com o
   último local usado. Mensagens com [destino] pedem o destino
   (`… em trânsito para [Pernambuco] …`). O texto pode ser editado, e também dá para
   **escrever outra mensagem** do zero. A data e a hora já vêm com o momento atual.
   Clique em **Publicar atualização**. A caixa roxa à direita mostra como o cliente vai ver.
4. **Roteiro automático até a chegada no Brasil:** na tela do pedido, abra o quadro com esse nome,
   confira a data da compra, escolha até qual etapa ir e clique em **Montar prévia**. O painel
   espalha as etapas de antes do Brasil (pagamento, separação, embalado, postado, consolidação,
   embarque, em trânsito), sem local e com horários variados. Etapas com data no futuro ficam
   desmarcadas. Confira e clique em **Lançar**. Os textos ficam em `lib/roteiro.ts`.
5. **Lista de pedidos:** busca por cliente, produto, código ou código real; botão
   **Sem atualização há +2 dias** mostra os pedidos parados (não entregues), mais antigos primeiro.
   A lista mostra 20 pedidos por página.
6. Errou? Na mesma tela, em **Já publicado**, clique em **Editar** para corrigir texto, etapa,
   data, hora ou recado, ou em **Apagar** para tirar a linha.

## Para quem programa

```bash
cp .env.example .env.local   # preencha com os dados do Supabase
npm install
npm run dev                  # http://localhost:3000
```

- `app/page.tsx`: página pública. Usa a função `rastrear()` do banco, que devolve um único
  pedido pelo código e só com o primeiro nome do cliente (o público não consegue listar pedidos).
- `app/painel/`: painel. Ações no servidor em `app/painel/actions.ts`.
- `proxy.ts`: renova o login e protege `/painel`.
- `supabase/schema.sql`: tabelas, regras de segurança (RLS) e funções.
- `lib/status.ts`: lista de mensagens prontas e as 5 etapas da barra (edite aqui para mudar os textos).
- `lib/codigo.ts`: código `BR` + 8 números aleatórios + 1 dígito verificador + `CG`.
- Link da loja e contatos da Central de Atendimento (`/atendimento`): `lib/config.ts`.
- `supabase/correcoes/`: comandos para rodar uma vez em bancos já criados.
