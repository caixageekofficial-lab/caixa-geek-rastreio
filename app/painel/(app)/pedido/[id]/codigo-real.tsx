"use client";

import { useActionState, useEffect, useState } from "react";
import { salvarCodigoReal, type EstadoCodigoReal } from "../../../actions";

/** Código real da transportadora: só a equipe vê. Mostra, copia e edita. */
export function CodigoReal({ pedidoId, codigoReal }: { pedidoId: string; codigoReal: string | null }) {
  const [editando, setEditando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [estado, acao, salvando] = useActionState<EstadoCodigoReal, FormData>(salvarCodigoReal, {});

  useEffect(() => {
    if (estado.ok) setEditando(false);
  }, [estado.ok]);

  async function copiar() {
    if (!codigoReal) return;
    try {
      await navigator.clipboard.writeText(codigoReal);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  if (editando) {
    return (
      <form action={acao} className="codigo-real codigo-real-edicao">
        <input type="hidden" name="id" value={pedidoId} />
        <label htmlFor="codigo_real" className="campo-mini">
          Código real de rastreio (só a equipe vê). Deixe vazio para tirar.
        </label>
        <div className="campo-linha">
          <input
            id="codigo_real"
            name="codigo_real"
            className="campo-texto mono"
            defaultValue={codigoReal ?? ""}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={60}
            autoFocus
            style={{ flex: "1 1 220px" }}
          />
          <button type="submit" className="btn btn-pequeno" disabled={salvando}>
            {salvando ? "Salvando…" : "Salvar"}
          </button>
          <button type="button" className="btn-contorno btn-pequeno" onClick={() => setEditando(false)}>
            Cancelar
          </button>
        </div>
        {estado.erro && (
          <p role="alert" className="erro">
            {estado.erro}
          </p>
        )}
      </form>
    );
  }

  return (
    <div className="codigo-real">
      <span className="codigo-real-rotulo">Código real (só a equipe vê):</span>
      {codigoReal ? (
        <>
          <span className="mono codigo-real-valor">{codigoReal}</span>
          <button type="button" className="link-texto" onClick={copiar}>
            {copiado ? "Copiado" : "Copiar"}
          </button>
          <button type="button" className="link-texto" onClick={() => setEditando(true)}>
            Editar
          </button>
        </>
      ) : (
        <button type="button" className="link-texto" onClick={() => setEditando(true)}>
          + Adicionar
        </button>
      )}
    </div>
  );
}
