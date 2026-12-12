import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { sair } from "../actions";
import { NavPainel } from "./nav";

export const metadata: Metadata = { title: "Painel de pedidos | CaixaGeek", robots: { index: false } };

export default async function PainelLayout({ children }: LayoutProps<"/painel">) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/painel/login");
  const { data: admin } = await supabase.rpc("eh_admin");

  return (
    <div className="pagina">
      <div className="faixa-roxa">Painel interno · só a equipe vê esta área</div>
      <header className="topo painel-topo">
        <div className="container topo-conteudo">
          <a href="/painel" className="topo-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="CaixaGeek" width={94} height={52} />
          </a>
          <div className="painel-usuario">
            <span>{user.email}</span>
            <form action={sair}>
              <button type="submit">Sair</button>
            </form>
          </div>
        </div>
      </header>
      {admin && <NavPainel />}
      <main className="container conteudo">
        {admin ? (
          children
        ) : (
          <div className="cartao cartao-pad pilha">
            <h1 className="painel-h1">Sem acesso</h1>
            <p className="painel-sub">
              Este e-mail entrou, mas ainda não está liberado para usar o painel. Peça para quem cuida do
              Supabase adicionar <b>{user.email}</b> na tabela <b>admins</b>.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
