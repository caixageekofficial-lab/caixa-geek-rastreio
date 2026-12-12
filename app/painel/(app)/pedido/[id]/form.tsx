"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { publicarEvento, type Estado } from "../../../actions";
import { ETAPAS, GRUPOS, MODELOS, precisaCidade, preencherCidade } from "@/lib/status";

type Props = {
  pedidoId: string;
  etapaAtual: number;
  cidadeInicial: string;
  ufInicial: string;
  dataInicial: string;
  horaInicial: string;
  /** Conteúdo extra da coluna da direita (lista do que já foi publicado). */
  lateral: React.ReactNode;
};

const LIVRE = "livre";

function formatarData(iso: string) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

/** Como o modelo aparece no botão: {cidade} vira [cidade]. */
function rotuloModelo(texto: string) {
  return texto.replaceAll("{cidade}", "[cidade]");
}

export function AtualizarForm({
  pedidoId,
  etapaAtual,
  cidadeInicial,
  ufInicial,
  dataInicial,
  horaInicial,
  lateral,
}: Props) {
  const [estado, acao, enviando] = useActionState<Estado, FormData>(publicarEvento, {});
  const [escolha, setEscolha] = useState<string>("");
  const [cidade, setCidade] = useState(cidadeInicial);
  const [uf, setUf] = useState(ufInicial);
  const [textoEditado, setTextoEditado] = useState<string | null>(null);
  const [etapa, setEtapa] = useState(etapaAtual);
  const [data, setData] = useState(dataInicial);
  const [hora, setHora] = useState(horaInicial);
  const [nota, setNota] = useState("");

  const modelo = MODELOS.find((m) => m.id === escolha);
  const livre = escolha === LIVRE;
  const pedeCidade = !!modelo && precisaCidade(modelo.texto);
  // Enquanto a pessoa não mexe no texto, ele acompanha o modelo e a cidade digitada.
  const mensagem = textoEditado ?? (modelo ? preencherCidade(modelo.texto, cidade, uf) : "");

  function escolher(id: string) {
    setEscolha(id);
    setTextoEditado(id === LIVRE ? "" : null);
    const m = MODELOS.find((x) => x.id === id);
    setEtapa(m ? m.etapa : etapaAtual);
    // No celular a lista é comprida: leva a pessoa direto para o próximo passo.
    if (window.innerWidth < 760) {
      requestAnimationFrame(() =>
        document.getElementById("depois-da-escolha")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    }
  }

  return (
    <div className="atualizar-grade">
      <form action={acao} className="cartao atualizar-form">
        <input type="hidden" name="pedido_id" value={pedidoId} />
        <input type="hidden" name="mensagem" value={mensagem} />

        <fieldset className="grupo">
          <legend>1. Escolha uma mensagem pronta</legend>
          <span className="campo-ajuda" style={{ marginBottom: 4 }}>
            São as atualizações que os sites de compra costumam mostrar. Depois de escolher, dá para editar o
            texto.
          </span>
          {GRUPOS.map((g) => (
            <div key={g.nome} className="grupo-modelos">
              <span className="grupo-nome">{g.nome}</span>
              <div className="opcoes">
                {g.modelos.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className="opcao"
                    aria-pressed={escolha === m.id}
                    onClick={() => escolher(m.id)}
                  >
                    <span className="opcao-texto">{rotuloModelo(m.texto)}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="grupo-modelos">
            <span className="grupo-nome">Outra</span>
            <div className="opcoes">
              <button
                type="button"
                className="opcao opcao-livre"
                aria-pressed={livre}
                onClick={() => escolher(LIVRE)}
              >
                <span className="opcao-nome">+ Escrever outra mensagem</span>
                <span className="opcao-ajuda">Para algo que não está na lista.</span>
              </button>
            </div>
          </div>
        </fieldset>

        {escolha && (
          <>
            <span id="depois-da-escolha" className="ancora" aria-hidden="true" />
            {pedeCidade && (
              <div className="campo" style={{ gap: 8 }}>
                <span className="campo-rotulo">2. Qual cidade?</span>
                <span className="campo-ajuda">
                  Entra no lugar de [cidade]. O cliente lê: “Curitiba - PR”.
                </span>
                <div className="campo-linha">
                  <div className="cidade">
                    <label htmlFor="cidade" className="campo-mini">
                      Cidade
                    </label>
                    <input
                      id="cidade"
                      className="campo-texto"
                      value={cidade}
                      onChange={(e) => setCidade(e.target.value)}
                      placeholder="Ex.: Curitiba"
                    />
                  </div>
                  <div className="uf">
                    <label htmlFor="uf" className="campo-mini">
                      UF
                    </label>
                    <input
                      id="uf"
                      className="campo-texto"
                      value={uf}
                      onChange={(e) => setUf(e.target.value.toUpperCase())}
                      maxLength={2}
                      placeholder="PR"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="campo" style={{ gap: 8 }}>
              <label htmlFor="texto" className="campo-rotulo">
                {pedeCidade ? "3." : "2."} Mensagem que o cliente vai ler
              </label>
              <span className="campo-ajuda">
                {livre
                  ? "Escreva do jeito que quiser. Ex.: Seu pedido chegou em Joinville - SC."
                  : "Já vem pronta. Pode editar à vontade antes de publicar."}
              </span>
              <textarea
                id="texto"
                className="campo-texto"
                value={mensagem}
                onChange={(e) => setTextoEditado(e.target.value)}
                maxLength={300}
              />
              {textoEditado !== null && modelo && (
                <span className="campo-ajuda">
                  Você editou o texto.{" "}
                  <button type="button" className="link-texto" onClick={() => setTextoEditado(null)}>
                    Voltar ao texto pronto
                  </button>
                </span>
              )}
            </div>

            <div className="campo" style={{ gap: 8 }}>
              <label htmlFor="etapa" className="campo-rotulo">
                Etapa na barra de progresso
              </label>
              <span className="campo-ajuda">
                {livre
                  ? "Em qual parte do caminho o pedido está com essa mensagem."
                  : "Já vem certa para a mensagem escolhida. Só mude se precisar."}
              </span>
              <select
                id="etapa"
                name="etapa"
                className="campo-texto"
                value={etapa}
                onChange={(e) => setEtapa(Number(e.target.value))}
                style={{ maxWidth: 320 }}
              >
                {ETAPAS.map((nome, i) => (
                  <option key={nome} value={i}>
                    {nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="campo" style={{ gap: 8 }}>
              <span className="campo-rotulo">Quando aconteceu?</span>
              <span className="campo-ajuda">Já vem com a data e a hora de agora. Só mude se precisar.</span>
              <div className="campo-linha">
                <div className="cidade" style={{ flex: "1 1 160px" }}>
                  <label htmlFor="data" className="campo-mini">
                    Data
                  </label>
                  <input
                    id="data"
                    name="data"
                    type="date"
                    className="campo-texto"
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                  />
                </div>
                <div className="cidade" style={{ flex: "1 1 120px" }}>
                  <label htmlFor="hora" className="campo-mini">
                    Hora
                  </label>
                  <input
                    id="hora"
                    name="hora"
                    type="time"
                    className="campo-texto"
                    value={hora}
                    onChange={(e) => setHora(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="campo" style={{ gap: 8 }}>
              <label htmlFor="nota" className="campo-rotulo">
                Recado extra <span style={{ fontWeight: 400, color: "#6B6B75" }}>(opcional)</span>
              </label>
              <span className="campo-ajuda">
                Aparece menor, embaixo da mensagem. Ex.: Deve chegar até sexta-feira.
              </span>
              <textarea
                id="nota"
                name="nota"
                className="campo-texto"
                value={nota}
                onChange={(e) => setNota(e.target.value)}
                maxLength={300}
              />
            </div>
          </>
        )}

        {estado.erro && (
          <p role="alert" className="erro">
            {estado.erro}
          </p>
        )}
        <div className="acoes">
          <button type="submit" className="btn" disabled={enviando || !escolha}>
            {enviando ? "Publicando…" : "Publicar atualização"}
          </button>
          <Link href="/painel" className="btn-contorno">
            Cancelar
          </Link>
        </div>
      </form>

      <aside className="atualizar-lado">
        <div className="previa">
          <span className="previa-rotulo">Prévia: assim o cliente vai ver</span>
          <div className="previa-linha">
            <span className="previa-losango" aria-hidden="true" />
            <div className="previa-textos">
              <span className="previa-titulo">{mensagem.trim() || "Escolha uma mensagem"}</span>
              <span className="previa-mini">{`${formatarData(data)} às ${hora}`}</span>
              {nota.trim() && <span className="previa-local">{nota.trim()}</span>}
              <span className="previa-mini">Etapa: {ETAPAS[etapa]}</span>
            </div>
          </div>
        </div>
        {lateral}
      </aside>
    </div>
  );
}
