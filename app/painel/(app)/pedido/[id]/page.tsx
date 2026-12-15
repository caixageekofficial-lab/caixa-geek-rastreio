import Link from "next/link";
import { notFound } from "next/navigation";
import { BotaoConfirmar } from "@/components/botao-confirmar";
import { createClient } from "@/lib/supabase/server";
import { agoraParaFormulario, dataHora, paraFormulario } from "@/lib/datas";
import { MENSAGEM_INICIAL, localDaMensagem, nomeEtapa } from "@/lib/status";
import { excluirPedido } from "../../../actions";
import { EventoPublicado } from "./evento-publicado";
import { AtualizarForm } from "./form";
import { CodigoReal } from "./codigo-real";
import { RoteiroAutomatico } from "./roteiro";

type EventoBd = {
  id: string;
  mensagem: string;
  etapa: number;
  nota: string | null;
  ocorrido_em: string;
  criado_em: string;
};

/** Último local usado: "[Barueri - SP] ..." ou, nas mensagens antigas, "...: Curitiba - PR". */
function ultimoLocal(eventos: EventoBd[]) {
  for (const ev of eventos) {
    const novo = localDaMensagem(ev.mensagem);
    if (novo) return novo;
    const antigo = ev.mensagem.match(/(?:: |centro de |em )([^:,.[\]]+? - [A-Z]{2})\b/);
    if (antigo) return antigo[1].trim();
  }
  return "";
}

export default async function PedidoPage({ params }: PageProps<"/painel/pedido/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: pedido } = await supabase
    .from("pedidos")
    .select("id, cliente, produto, codigo, codigo_real, criado_em, eventos(id, mensagem, etapa, nota, ocorrido_em, criado_em)")
    .eq("id", id)
    .maybeSingle();
  if (!pedido) notFound();

  const eventos = [...(pedido.eventos as EventoBd[])].sort(
    (a, b) => b.ocorrido_em.localeCompare(a.ocorrido_em) || b.criado_em.localeCompare(a.criado_em),
  );
  const localAtual = ultimoLocal(eventos);
  const agora = agoraParaFormulario();
  // Data da compra: a do "Seu pedido foi criado" (a equipe costuma ajustar para o dia da compra).
  const criado = eventos.findLast((ev) => ev.mensagem === MENSAGEM_INICIAL);
  const compra = paraFormulario(criado?.ocorrido_em ?? pedido.criado_em);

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
        <CodigoReal pedidoId={pedido.id} codigoReal={pedido.codigo_real} />
      </div>
      <RoteiroAutomatico
        pedidoId={pedido.id}
        dataInicial={compra.data}
        horaInicial={compra.hora}
        jaPublicadas={eventos.map((ev) => ev.mensagem)}
      />
      <AtualizarForm
        pedidoId={pedido.id}
        etapaAtual={eventos[0]?.etapa ?? 0}
        localInicial={localAtual}
        dataInicial={agora.data}
        horaInicial={agora.hora}
        lateral={
          <>
            <div className="cartao publicado">
              <span className="previa-rotulo" style={{ color: "#6B6B75" }}>
                Já publicado
              </span>
              {eventos.length === 0 && <span className="campo-ajuda">Nada publicado ainda.</span>}
              {eventos.map((ev) => {
                const f = paraFormulario(ev.ocorrido_em);
                return (
                  <EventoPublicado
                    key={`${ev.id}-${ev.mensagem}-${ev.ocorrido_em}-${ev.etapa}-${ev.nota ?? ""}`}
                    pedidoId={pedido.id}
                    evento={ev}
                    quando={dataHora(ev.ocorrido_em)}
                    nomeEtapa={nomeEtapa(ev.etapa)}
                    data={f.data}
                    hora={f.hora}
                  />
                );
              })}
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
