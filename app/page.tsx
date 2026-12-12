import { IconeCaminhao, IconeLupa } from "@/components/icones";
import Link from "next/link";
import { Rodape, Topo } from "@/components/site";
import { codigoValido, normalizarCodigo } from "@/lib/codigo";
import { diaMes, dataHora, hora } from "@/lib/datas";
import { ETAPAS, nomeEtapa } from "@/lib/status";
import { createClient } from "@/lib/supabase/server";

type Evento = { mensagem: string; etapa: number; nota: string | null; ocorrido_em: string };
type Rastreio = { codigo: string; produto: string; cliente: string; eventos: Evento[] };

/** Só a primeira palavra do nome, sem pontuação solta. Ex.: "Dhébora (Grey's)" vira "Dhébora". */
function primeiroNome(nome: string) {
  return nome
    .trim()
    .split(/\s+/)[0]
    .replace(/[^\p{L}\p{M}'-]+$/u, "");
}

async function buscar(codigo: string): Promise<Rastreio | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("rastrear", { p_codigo: codigo });
  if (error) throw new Error("Não foi possível consultar o rastreio agora.");
  return (data as Rastreio | null) ?? null;
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const bruto = typeof params.codigo === "string" ? params.codigo : "";
  const codigo = normalizarCodigo(bruto);

  let erro = "";
  let pedido: Rastreio | null = null;
  if (bruto) {
    if (!codigoValido(codigo)) {
      erro = "Código inválido. Confira: são 13 caracteres, BR + 9 números + CG (ex.: BR482915732CG).";
    } else {
      try {
        pedido = await buscar(codigo);
        if (!pedido)
          erro =
            "Não encontramos esse código. Confira se digitou igual ao que enviamos. Se acabou de comprar, o rastreio pode levar até 2 dias úteis para aparecer.";
      } catch {
        erro = "O rastreio está fora do ar por um instante. Tente de novo em alguns minutos.";
      }
    }
  }

  return (
    <div className="pagina">
      <Topo />

      <section className="busca">
        <div className="container busca-conteudo">
          <h1>Rastreie seu pedido</h1>
          <p>Digite o código de rastreio que enviamos para você. Ele começa com BR e termina com CG.</p>
          <form className="busca-form" action="/" method="get" role="search">
            <label htmlFor="codigo" className="sr-only">
              Código de rastreio
            </label>
            <input
              id="codigo"
              name="codigo"
              className="busca-input"
              defaultValue={codigo}
              placeholder="BR000000000CG"
              maxLength={20}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              required
            />
            <button type="submit" className="btn btn-busca">
              <IconeLupa />
              Rastrear
            </button>
          </form>
          {erro && (
            <p role="alert" className="busca-erro">
              {erro}
            </p>
          )}
        </div>
      </section>

      <main className="container conteudo">{pedido ? <Resultado pedido={pedido} /> : <Dicas />}</main>

      <Rodape />
    </div>
  );
}

function Resultado({ pedido }: { pedido: Rastreio }) {
  const ultimo = pedido.eventos[0];
  const atual = ultimo?.etapa ?? 0;
  const status = nomeEtapa(atual);
  const classeSelo = atual === 4 ? "selo-status ok" : "selo-status";

  return (
    <div className="pilha">
      <div className="cartao">
        <div className="resumo-topo">
          <div className="resumo-col">
            <span className="rotulo-caps">Código de rastreio</span>
            <span className="resumo-codigo mono">{pedido.codigo}</span>
            <span className="resumo-sub">
              {pedido.produto} | Pedido de {primeiroNome(pedido.cliente)}
            </span>
          </div>
          <div className="resumo-col resumo-col-dir">
            <span className={classeSelo}>
              <IconeCaminhao />
              {status}
            </span>
            {ultimo && (
              <span className="resumo-sub">
                Atualizado em <b>{dataHora(ultimo.ocorrido_em)}</b>
              </span>
            )}
          </div>
        </div>
        <ol className="etapas" aria-label="Etapas da entrega">
          {ETAPAS.map((nome, i) => (
            <li
              key={nome}
              className={i === atual ? "etapa atual" : i < atual ? "etapa feita" : "etapa"}
              aria-current={i === atual ? "step" : undefined}
            >
              <div className="etapa-barra" />
              <span className="etapa-nome">{nome}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="cartao cartao-pad">
        <h2 className="titulo-secao">Histórico do pedido</h2>
        <ol className="linha-tempo">
          {pedido.eventos.map((ev, i) => (
            <li className="evento" key={i}>
              <div className="evento-data">
                <div className="evento-dia">{diaMes(ev.ocorrido_em)}</div>
                <div className="evento-hora">{hora(ev.ocorrido_em)}</div>
              </div>
              <div className="evento-trilho" aria-hidden="true">
                <span className="losango" />
                <span className="evento-linha" />
              </div>
              <div className="evento-corpo">
                <span className="evento-titulo">{ev.mensagem}</span>
                {ev.nota && <span className="evento-nota">{ev.nota}</span>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function Dicas() {
  return (
    <div className="dicas">
      <div className="cartao dica">
        <strong>Onde acho o código?</strong>
        <span>
          Enviamos pelo mesmo canal em que você falou com a gente, como WhatsApp, e-mail ou redes sociais.
        </span>
      </div>
      <div className="cartao dica">
        <strong>Ainda sem atualização?</strong>
        <span>O primeiro registro pode levar até 2 dias úteis após a compra.</span>
      </div>
      <div className="cartao dica">
        <strong>Precisa de ajuda?</strong>
        <Link href="/atendimento">Fale com o atendimento</Link>
      </div>
    </div>
  );
}
