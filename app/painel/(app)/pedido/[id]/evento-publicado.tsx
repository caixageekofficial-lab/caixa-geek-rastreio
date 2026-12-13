"use client";

import { useActionState, useEffect, useState } from "react";
import { apagarEvento, editarEvento, type EstadoEdicao } from "../../../actions";
import { BotaoConfirmar } from "@/components/botao-confirmar";
import { ETAPAS } from "@/lib/status";

type Props = {
  pedidoId: string;
  evento: { id: string; mensagem: string; etapa: number; nota: string | null; ocorrido_em: string };
  quando: string;
  nomeEtapa: string;
  data: string;
  hora: string;
};

/** Uma linha de "Já publicado", com Editar e Apagar. */
export function EventoPublicado({ pedidoId, evento, quando, nomeEtapa, data, hora }: Props) {
  const [editando, setEditando] = useState(false);
  const [estado, acao, salvando] = useActionState<EstadoEdicao, FormData>(editarEvento, {});

  useEffect(() => {
    if (estado.ok) setEditando(false);
  }, [estado.ok]);

  if (!editando) {
    return (
      <div className="publicado-item">
        <div>
          <strong>{evento.mensagem}</strong>
          <span>
            {quando} | {nomeEtapa}
          </span>
          {evento.nota && <span className="publicado-nota">{evento.nota}</span>}
        </div>
        <div className="publicado-acoes">
          <button type="button" className="link-texto link-editar" onClick={() => setEditando(true)}>
            Editar
          </button>
          <form action={apagarEvento}>
            <input type="hidden" name="id" value={evento.id} />
            <input type="hidden" name="pedido_id" value={pedidoId} />
            <BotaoConfirmar
              className="link-texto"
              pergunta={`Apagar a atualização "${evento.mensagem}"? O cliente deixa de ver essa linha.`}
            >
              Apagar
            </BotaoConfirmar>
          </form>
        </div>
      </div>
    );
  }

  const idc = (n: string) => `${n}-${evento.id}`;
  return (
    <form action={acao} className="publicado-edicao">
      <input type="hidden" name="id" value={evento.id} />
      <input type="hidden" name="pedido_id" value={pedidoId} />
      <input type="hidden" name="original" value={evento.ocorrido_em} />
      <input type="hidden" name="data_original" value={data} />
      <input type="hidden" name="hora_original" value={hora} />
      <span className="campo-rotulo">Editando atualização</span>
      <div className="campo">
        <label htmlFor={idc("msg")} className="campo-mini">
          Mensagem
        </label>
        <textarea
          id={idc("msg")}
          name="mensagem"
          className="campo-texto"
          defaultValue={evento.mensagem}
          maxLength={300}
          required
        />
      </div>
      <div className="campo">
        <label htmlFor={idc("etapa")} className="campo-mini">
          Etapa na barra
        </label>
        <select id={idc("etapa")} name="etapa" className="campo-texto" defaultValue={evento.etapa}>
          {ETAPAS.map((nome, i) => (
            <option key={nome} value={i}>
              {nome}
            </option>
          ))}
        </select>
      </div>
      <div className="campo-linha">
        <div className="campo" style={{ flex: "1 1 140px" }}>
          <label htmlFor={idc("data")} className="campo-mini">
            Data
          </label>
          <input id={idc("data")} name="data" type="date" className="campo-texto" defaultValue={data} />
        </div>
        <div className="campo" style={{ flex: "1 1 110px" }}>
          <label htmlFor={idc("hora")} className="campo-mini">
            Hora
          </label>
          <input id={idc("hora")} name="hora" type="time" className="campo-texto" defaultValue={hora} />
        </div>
      </div>
      <div className="campo">
        <label htmlFor={idc("nota")} className="campo-mini">
          Recado extra (opcional)
        </label>
        <textarea
          id={idc("nota")}
          name="nota"
          className="campo-texto"
          defaultValue={evento.nota ?? ""}
          maxLength={300}
        />
      </div>
      {estado.erro && (
        <p role="alert" className="erro">
          {estado.erro}
        </p>
      )}
      <div className="campo-linha">
        <button type="submit" className="btn btn-pequeno" disabled={salvando}>
          {salvando ? "Salvando…" : "Salvar"}
        </button>
        <button type="button" className="btn-contorno btn-pequeno" onClick={() => setEditando(false)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
