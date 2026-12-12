import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoConfirmar } from "@/components/botao-confirmar";
import { createClient } from "@/lib/supabase/server";
import { agoraParaFormulario, dataHora } from "@/lib/datas";
import { nomeEtapa } from "@/lib/status";
import { apagarEvento, excluirPedido } from "../../../actions";
import { AtualizarForm } from "./form";

type EventoBd = {
  id: string;
  mensagem: string;
  etapa: number;
  nota: string | null;
  ocorrido_em: string;
  criado_em: string;
};

/** Tenta descobrir a última cidade usada, procurando "Cidade - UF" nas mensagens. */
function ultimaCidade(eventos: EventoBd[]) {
  for (const ev of eventos) {
    const m = ev.mensagem.match(/(?:: |centro de |em )([^:,.]+?) - ([A-Z]{2})\b/);
    if (m) return { cidade: m[1].trim(), uf: m[2] };
  }
  return { cidade: "", uf: "" };
}

export default async function PedidoPage({ params }: PageProps<"/painel/pedido/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: pedido } = await supabase
    .from("pedidos")
    .select("id, cliente, produto, codigo, eventos(id, mensagem, etapa, nota, ocorrido_em, criado_em)")
    .eq("id", id)
    .maybeSingle();
  if (!pedido) notFound();

  const eventos = [...(pedido.eventos as EventoBd[])].sort(
    (a, b) => b.ocorrido_em.localeCompare(a.ocorrido_em) || b.criado_em.localeCompare(a.criado_em),
  );
  const atual = ultimaCidade(eventos);
  const agora = agoraParaFormulario();

  return (
    <div className="pilha">
      <Link href="/painel" className="voltar">
        ← Voltar para pedidos
      </Link>
      <div>
        <h1 className="painel-h1">Atualizar rastreio</h1>
        <p className="painel-sub" style={{ fontSize: 16, marginTop: 6 }}>
          {pedido.cliente} | {pedido.produto} |{" "}
          <span className="mono" style={{ color: "#1E1E1E" }}>
            {pedido.codigo}
          </span>
        </p>
      </div>
      <AtualizarForm
        pedidoId={pedido.id}
        etapaAtual={eventos[0]?.etapa ?? 0}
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
                    <strong>{ev.mensagem}</strong>
                    <span>
                      {dataHora(ev.ocorrido_em)} | {nomeEtapa(ev.etapa)}
                    </span>
                  </div>
                  <form action={apagarEvento}>
                    <input type="hidden" name="id" value={ev.id} />
                    <input type="hidden" name="pedido_id" value={pedido.id} />
                    <BotaoConfirmar
                      className="link-texto"
                      pergunta={`Apagar a atualização "${ev.mensagem}"? O cliente deixa de ver essa linha.`}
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
