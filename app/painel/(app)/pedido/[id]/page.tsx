import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoConfirmar } from "@/components/botao-confirmar";
import { createClient } from "@/lib/supabase/server";
import { agoraParaFormulario, dataHora } from "@/lib/datas";
import { apagarEvento, excluirPedido } from "../../../actions";
import { AtualizarForm } from "./form";

type EventoBd = {
  id: string;
  status: string;
  local: string;
  nota: string | null;
  ocorrido_em: string;
  criado_em: string;
};

/** Tenta descobrir a cidade atual a partir do último local publicado. */
function cidadeAtual(local: string | undefined) {
  if (!local) return { cidade: "", uf: "" };
  const m = local.match(/para (.+)\/(\w\w)$/) || local.match(/^(.+)\/(\w\w)$/);
  return m ? { cidade: m[1], uf: m[2] } : { cidade: "", uf: "" };
}

export default async function PedidoPage({ params }: PageProps<"/painel/pedido/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: pedido } = await supabase
    .from("pedidos")
    .select("id, cliente, produto, codigo, eventos(id, status, local, nota, ocorrido_em, criado_em)")
    .eq("id", id)
    .maybeSingle();
  if (!pedido) notFound();

  const eventos = [...(pedido.eventos as EventoBd[])].sort(
    (a, b) => b.ocorrido_em.localeCompare(a.ocorrido_em) || b.criado_em.localeCompare(a.criado_em),
  );
  const atual = cidadeAtual(eventos[0]?.local);
  const agora = agoraParaFormulario();

  return (
    <div className="pilha">
      <Link href="/painel" className="voltar">
        ← Voltar para pedidos
      </Link>
      <div>
        <h1 className="painel-h1">Atualizar localização</h1>
        <p className="painel-sub" style={{ fontSize: 16, marginTop: 6 }}>
          {pedido.cliente} · {pedido.produto} ·{" "}
          <span className="mono" style={{ color: "#1E1E1E" }}>
            {pedido.codigo}
          </span>
        </p>
      </div>
      <AtualizarForm
        pedidoId={pedido.id}
        cidadeInicial={atual.cidade}
        ufInicial={atual.uf}
        dataInicial={agora.data}
        horaInicial={agora.hora}
        lateral={
          <>
            <div className="cartao publicado">
              <span className="previa-rotulo" style={{ color: "#6B6B75" }}>
                Já publicado
              </span>
              {eventos.length === 0 && <span className="campo-ajuda">Nada publicado ainda.</span>}
              {eventos.map((ev) => (
                <div className="publicado-item" key={ev.id}>
                  <div>
                    <strong>{ev.status}</strong>
                    <span>
                      {dataHora(ev.ocorrido_em)} · {ev.local}
                    </span>
                  </div>
                  <form action={apagarEvento}>
                    <input type="hidden" name="id" value={ev.id} />
                    <input type="hidden" name="pedido_id" value={pedido.id} />
                    <BotaoConfirmar
                      className="link-texto"
                      pergunta={`Apagar a atualização "${ev.status}"? O cliente deixa de ver essa linha.`}
                    >
                      Apagar
                    </BotaoConfirmar>
                  </form>
                </div>
              ))}
            </div>
            <form action={excluirPedido}>
              <input type="hidden" name="id" value={pedido.id} />
              <input type="hidden" name="cliente" value={pedido.cliente} />
              <BotaoConfirmar
                className="btn-contorno btn-pequeno btn-perigo"
                pergunta={`Excluir o pedido de ${pedido.cliente}? O código ${pedido.codigo} para de funcionar no rastreio. Não dá para desfazer.`}
              >
                Excluir pedido
              </BotaoConfirmar>
            </form>
          </>
        }
      />
    </div>
  );
}
