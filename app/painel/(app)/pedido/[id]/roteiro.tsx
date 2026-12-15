"use client";

import { useActionState, useEffect, useState } from "react";
import { lancarRoteiro, type EstadoRoteiro } from "../../../actions";
import { paraFormulario, paraTimestamp } from "@/lib/datas";
import { PASSOS_ROTEIRO, montarRoteiro } from "@/lib/roteiro";
import { nomeEtapa } from "@/lib/status";

type Linha = { data: string; hora: string; incluir: boolean };

type Props = {
  pedidoId: string;
  /** Data e hora da compra (do "Seu pedido foi criado"), no formato dos campos. */
  dataInicial: string;
  horaInicial: string;
  /** Mensagens que o pedido já tem, para não repetir. */
  jaPublicadas: string[];
};

function noFuturo(l: Linha) {
  const iso = paraTimestamp(l.data, l.hora);
  return !!iso && new Date(iso).getTime() > Date.now();
}

function formatarData(iso: string) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}` : iso;
}

export function RoteiroAutomatico({ pedidoId, dataInicial, horaInicial, jaPublicadas }: Props) {
  const [estado, acao, lancando] = useActionState<EstadoRoteiro, FormData>(lancarRoteiro, {});
  const [aberto, setAberto] = useState(false);
  const [dataInicio, setDataInicio] = useState(dataInicial);
  const [horaInicio, setHoraInicio] = useState(horaInicial);
  const [ate, setAte] = useState(PASSOS_ROTEIRO.length - 1);
  const [linhas, setLinhas] = useState<Linha[] | null>(null);
  const [erroInicio, setErroInicio] = useState("");
  const [lancadas, setLancadas] = useState(0);

  const publicadas = new Set(jaPublicadas);

  useEffect(() => {
    if (estado.ok) {
      setLinhas(null);
      setLancadas(estado.lancadas ?? 0);
    }
  }, [estado.ok, estado.lancadas]);

  function montar() {
    const inicio = paraTimestamp(dataInicio, horaInicio);
    if (!inicio) {
      setErroInicio("Confira a data e a hora da compra.");
      return;
    }
    setErroInicio("");
    setLancadas(0);
    const datas = montarRoteiro(inicio);
    setLinhas(
      PASSOS_ROTEIRO.slice(0, ate + 1).map((p, i) => {
        const f = paraFormulario(datas[i]);
        const l = { data: f.data, hora: f.hora, incluir: true };
        l.incluir = !noFuturo(l) && !publicadas.has(p.mensagem);
        return l;
      }),
    );
  }

  function mudar(i: number, campo: Partial<Linha>) {
    setLinhas((ls) => ls && ls.map((l, j) => (j === i ? { ...l, ...campo } : l)));
  }

  const marcadas = linhas?.filter((l) => l.incluir).length ?? 0;
  const futuras = linhas?.filter((l) => noFuturo(l)).length ?? 0;
  const algumaMarcadaNoFuturo = !!linhas?.some((l) => l.incluir && noFuturo(l));

  return (
    <details
      className="cartao roteiro"
      open={aberto}
      onToggle={(e) => setAberto((e.target as HTMLDetailsElement).open)}
    >
      <summary className="roteiro-titulo">
        <span>Fazer roteiro automático até a chegada no Brasil</span>
        <span className="campo-ajuda">
          Lança de uma vez as etapas de antes do Brasil, sem local. Você confere antes de salvar.
        </span>
      </summary>

      <div className="roteiro-corpo">
        {lancadas > 0 && !linhas && (
          <div role="status" className="aviso">
            {lancadas === 1 ? "1 atualização lançada." : `${lancadas} atualizações lançadas.`} Confira em
            Já publicado. Dá para editar ou apagar qualquer uma.
          </div>
        )}

        <div className="campo" style={{ gap: 8 }}>
          <span className="campo-rotulo">1. Quando foi a compra?</span>
          <span className="campo-ajuda">
            Já vem com a data do “Seu pedido foi criado”. As datas são espalhadas a partir daqui.
          </span>
          <div className="campo-linha">
            <div className="cidade" style={{ flex: "1 1 160px" }}>
              <label htmlFor="roteiro-data" className="campo-mini">
                Data
              </label>
              <input
                id="roteiro-data"
                type="date"
                className="campo-texto"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
              />
            </div>
            <div className="cidade" style={{ flex: "1 1 120px" }}>
              <label htmlFor="roteiro-hora" className="campo-mini">
                Hora
              </label>
              <input
                id="roteiro-hora"
                type="time"
                className="campo-texto"
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
              />
            </div>
          </div>
          {erroInicio && (
            <p role="alert" className="erro">
              {erroInicio}
            </p>
          )}
        </div>

        <div className="campo" style={{ gap: 8 }}>
          <label htmlFor="roteiro-ate" className="campo-rotulo">
            2. Até qual etapa?
          </label>
          <span className="campo-ajuda">
            Se o pacote ainda não saiu, pare antes. Nada é lançado com data no futuro.
          </span>
          <select
            id="roteiro-ate"
            className="campo-texto"
            value={ate}
            onChange={(e) => setAte(Number(e.target.value))}
          >
            {PASSOS_ROTEIRO.map((p, i) => (
              <option key={p.mensagem} value={i}>
                {i + 1}. {p.mensagem}
              </option>
            ))}
          </select>
        </div>

        <div className="campo-linha">
          <button type="button" className="btn btn-escuro btn-pequeno" onClick={montar}>
            {linhas ? "Sortear outros horários" : "Montar prévia"}
          </button>
        </div>

        {linhas && (
          <form action={acao} className="roteiro-previa">
            <input type="hidden" name="pedido_id" value={pedidoId} />
            <span className="campo-rotulo">3. Confira e lance</span>
            <span className="campo-ajuda">
              Desmarque o que não quiser. Dá para mudar a data e a hora de cada uma.
            </span>
            <ol className="roteiro-lista">
              {linhas.map((l, i) => {
                const p = PASSOS_ROTEIRO[i];
                const futuro = noFuturo(l);
                const repetida = publicadas.has(p.mensagem);
                return (
                  <li key={p.mensagem} className={l.incluir ? "roteiro-item" : "roteiro-item desmarcado"}>
                    <label className="roteiro-marcar">
                      <input
                        type="checkbox"
                        name={`incluir_${i}`}
                        checked={l.incluir}
                        onChange={(e) => mudar(i, { incluir: e.target.checked })}
                      />
                      <span>
                        <strong>{p.mensagem}</strong>
                        <span className="campo-ajuda">
                          {formatarData(l.data)} às {l.hora} | {nomeEtapa(p.etapa)}
                        </span>
                        {futuro && <span className="roteiro-alerta">Data no futuro: fica para depois.</span>}
                        {repetida && <span className="roteiro-alerta">Já está publicada neste pedido.</span>}
                      </span>
                    </label>
                    <div className="roteiro-quando">
                      <input
                        type="date"
                        name={`data_${i}`}
                        aria-label={`Data de: ${p.mensagem}`}
                        className="campo-texto"
                        value={l.data}
                        onChange={(e) => mudar(i, { data: e.target.value })}
                      />
                      <input
                        type="time"
                        name={`hora_${i}`}
                        aria-label={`Hora de: ${p.mensagem}`}
                        className="campo-texto"
                        value={l.hora}
                        onChange={(e) => mudar(i, { hora: e.target.value })}
                      />
                    </div>
                  </li>
                );
              })}
            </ol>
            {futuras > 0 && (
              <span className="campo-ajuda">
                {futuras === 1
                  ? "1 etapa cairia no futuro e ficou desmarcada."
                  : `${futuras} etapas cairiam no futuro e ficaram desmarcadas.`}{" "}
                Lance depois pelo formulário normal ou volte aqui nos próximos dias.
              </span>
            )}
            {algumaMarcadaNoFuturo && (
              <p role="alert" className="erro">
                Tem etapa marcada com data no futuro. Desmarque ou mude a data.
              </p>
            )}
            {estado.erro && (
              <p role="alert" className="erro">
                {estado.erro}
              </p>
            )}
            <div className="acoes">
              <button
                type="submit"
                className="btn"
                disabled={lancando || marcadas === 0 || algumaMarcadaNoFuturo}
              >
                {lancando
                  ? "Lançando…"
                  : marcadas === 1
                    ? "Lançar 1 atualização"
                    : `Lançar ${marcadas} atualizações`}
              </button>
              <button type="button" className="btn-contorno" onClick={() => setLinhas(null)}>
                Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </details>
  );
}
