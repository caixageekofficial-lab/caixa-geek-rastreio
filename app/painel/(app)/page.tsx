import Link from "next/link";
import { IconeMais } from "@/components/icones";
import { createClient } from "@/lib/supabase/server";
import { dataHora } from "@/lib/datas";
import { ListaPedidos, type Linha } from "./lista";

type EventoBd = { mensagem: string; etapa: number; ocorrido_em: string; criado_em: string };
type PedidoBd = {
  id: string;
  cliente: string;
  produto: string;
  codigo: string;
  codigo_real: string | null;
  criado_em: string;
  eventos: EventoBd[];
};

export default async function PedidosPage({ searchParams }: PageProps<"/painel">) {
  const { aviso } = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pedidos")
    .select("id, cliente, produto, codigo, codigo_real, criado_em, eventos(mensagem, etapa, ocorrido_em, criado_em)")
    .order("criado_em", { ascending: false });

  const linhas: Linha[] = ((data ?? []) as PedidoBd[]).map((p) => {
    const ult = [...p.eventos].sort(
      (a, b) => b.ocorrido_em.localeCompare(a.ocorrido_em) || b.criado_em.localeCompare(a.criado_em),
    )[0];
    return {
      id: p.id,
      cliente: p.cliente,
      produto: p.produto,
      codigo: p.codigo,
      codigoReal: p.codigo_real ?? "",
      etapa: ult?.etapa ?? 0,
      quando: ult ? dataHora(ult.ocorrido_em) : "",
      mensagem: ult?.mensagem ?? "",
      ultimaMs: new Date(ult?.ocorrido_em ?? p.criado_em).getTime(),
    };
  });

  const total = linhas.length;
  return (
    <div className="pilha">
      <div className="painel-cabecalho">
        <div>
          <h1>Pedidos</h1>
          <p>{total === 1 ? "1 pedido com rastreio" : `${total} pedidos com rastreio`}</p>
        </div>
        <Link href="/painel/novo" className="btn">
          <IconeMais />
          Novo pedido
        </Link>
      </div>
      {typeof aviso === "string" && aviso && (
        <div role="status" className="aviso">
          {aviso}
        </div>
      )}
      {error ? (
        <p role="alert" className="erro">
          Não foi possível carregar os pedidos. Recarregue a página.
        </p>
      ) : (
        <ListaPedidos linhas={linhas} agora={Date.now()} />
      )}
    </div>
  );
}
