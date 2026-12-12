"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { publicarEvento, type Estado } from "../../../actions";
import { OPCOES_STATUS } from "@/lib/status";

type Props = {
  pedidoId: string;
  cidadeInicial: string;
  ufInicial: string;
  dataInicial: string;
  horaInicial: string;
  /** Conteúdo extra da coluna da direita (lista do que já foi publicado). */
  lateral: React.ReactNode;
};

function formatarData(iso: string) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : iso;
}

export function AtualizarForm({
  pedidoId,
  cidadeInicial,
  ufInicial,
  dataInicial,
  horaInicial,
  lateral,
}: Props) {
  const [estado, acao, enviando] = useActionState<Estado, FormData>(publicarEvento, {});
  const [status, setStatus] = useState<string>("");
  const [cidade, setCidade] = useState(cidadeInicial);
  const [uf, setUf] = useState(ufInicial);
  const [destCidade, setDestCidade] = useState("");
  const [destUf, setDestUf] = useState("");
  const [data, setData] = useState(dataInicial);
  const [hora, setHora] = useState(horaInicial);
  const [nota, setNota] = useState("");

  const emTransito = status === "Em trânsito";
  const origem = cidade ? `${cidade}/${uf || "__"}` : "Cidade/UF";
  const destino = destCidade ? `${destCidade}/${destUf || "__"}` : "Cidade/UF";
  const prevLocal = emTransito ? `De ${origem} para ${destino}` : origem;

  return (
    <div className="atualizar-grade">
      <form action={acao} className="cartao atualizar-form">
        <input type="hidden" name="pedido_id" value={pedidoId} />
        <input type="hidden" name="status" value={status} />

        <fieldset className="grupo">
          <legend>1. O que aconteceu com o pedido?</legend>
          <span className="campo-ajuda" style={{ marginBottom: 4 }}>
            Escolha a opção que descreve o momento atual. A frase cinza explica quando usar cada uma.
          </span>
          <div className="opcoes">
            {OPCOES_STATUS.map((o) => (
              <button
                key={o.nome}
                type="button"
                className="opcao"
                aria-pressed={status === o.nome}
                onClick={() => setStatus(o.nome)}
              >
                <span className="opcao-nome">{o.nome}</span>
                <span className="opcao-ajuda">{o.ajuda}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div className="campo" style={{ gap: 8 }}>
          <span className="campo-rotulo">
            {emTransito ? "2. De onde saiu?" : "2. Onde o pedido está agora?"}
          </span>
          <span className="campo-ajuda">
            {emTransito
              ? "A cidade de onde o pacote partiu nesta etapa."
              : "A cidade onde o pacote está neste momento."}
          </span>
          <div className="campo-linha">
            <div className="cidade">
              <label htmlFor="cidade" className="campo-mini">
                Cidade
              </label>
              <input
                id="cidade"
                name="cidade"
                className="campo-texto"
                value={cidade}
                onChange={(e) => setCidade(e.target.value)}
                placeholder="Ex.: Cajamar"
              />
            </div>
            <div className="uf">
              <label htmlFor="uf" className="campo-mini">
                UF
              </label>
              <input
                id="uf"
                name="uf"
                className="campo-texto"
                value={uf}
                onChange={(e) => setUf(e.target.value.toUpperCase())}
                maxLength={2}
                placeholder="SP"
              />
            </div>
          </div>
        </div>

        {emTransito && (
          <div className="campo" style={{ gap: 8 }}>
            <span className="campo-rotulo">Para onde está indo?</span>
            <span className="campo-ajuda">
              A próxima cidade do caminho. O cliente vai ler: “De Cajamar/SP para Belo Horizonte/MG”.
            </span>
            <div className="campo-linha">
              <div className="cidade">
                <label htmlFor="dest_cidade" className="campo-mini">
                  Cidade
                </label>
                <input
                  id="dest_cidade"
                  name="dest_cidade"
                  className="campo-texto"
                  value={destCidade}
                  onChange={(e) => setDestCidade(e.target.value)}
                  placeholder="Ex.: Belo Horizonte"
                />
              </div>
              <div className="uf">
                <label htmlFor="dest_uf" className="campo-mini">
                  UF
                </label>
                <input
                  id="dest_uf"
                  name="dest_uf"
                  className="campo-texto"
                  value={destUf}
                  onChange={(e) => setDestUf(e.target.value.toUpperCase())}
                  maxLength={2}
                  placeholder="MG"
                />
              </div>
            </div>
          </div>
        )}

        <div className="campo" style={{ gap: 8 }}>
          <span className="campo-rotulo">3. Quando aconteceu?</span>
          <span className="campo-ajuda">Já vem preenchido com agora. Só mude se o fato aconteceu antes.</span>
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
            4. Recado para o cliente <span style={{ fontWeight: 400, color: "#6B6B75" }}>(opcional)</span>
          </label>
          <span className="campo-ajuda">
            Aparece embaixo da atualização. Ex.: Deve chegar até sexta-feira.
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

        {estado.erro && (
          <p role="alert" className="erro">
            {estado.erro}
          </p>
        )}
        <div className="acoes">
          <button type="submit" className="btn" disabled={enviando}>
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
              <span className="previa-titulo">{status || "Escolha o que aconteceu"}</span>
              <span className="previa-local">{prevLocal}</span>
              <span className="previa-mini">{`${formatarData(data)} às ${hora}`}</span>
              {nota.trim() && <span className="previa-mini">{nota.trim()}</span>}
            </div>
          </div>
        </div>
        {lateral}
      </aside>
    </div>
  );
}
