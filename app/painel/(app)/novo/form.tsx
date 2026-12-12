"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { criarPedido, type Estado } from "../../actions";
import { gerarCodigo } from "@/lib/codigo";

export function NovoPedidoForm() {
  const [estado, acao, enviando] = useActionState<Estado, FormData>(criarPedido, {});
  // Campos controlados: assim nada some da tela se der erro ao salvar.
  const [cliente, setCliente] = useState("");
  const [produto, setProduto] = useState("");
  const [codigo, setCodigo] = useState("");
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <form action={acao} className="cartao cartao-pad pilha" style={{ gap: 22 }}>
      <div className="campo">
        <label htmlFor="cliente" className="campo-rotulo">
          Nome do cliente
        </label>
        <span className="campo-ajuda" id="ajuda-cliente">
          Como está no pedido da loja. Ex.: Mariana Souza
        </span>
        <input
          id="cliente"
          name="cliente"
          value={cliente}
          onChange={(e) => setCliente(e.target.value)}
          className="campo-texto"
          aria-describedby="ajuda-cliente"
          required
        />
      </div>
      <div className="campo">
        <label htmlFor="produto" className="campo-rotulo">
          Produto
        </label>
        <span className="campo-ajuda" id="ajuda-produto">
          Nome curto, do jeito que o cliente reconhece. Ex.: Caneca térmica 500 ml
        </span>
        <input
          id="produto"
          name="produto"
          value={produto}
          onChange={(e) => setProduto(e.target.value)}
          className="campo-texto"
          aria-describedby="ajuda-produto"
          required
        />
      </div>
      <div className="campo" style={{ gap: 8 }}>
        <span className="campo-rotulo">Código de rastreio</span>
        <span className="campo-ajuda">
          Clique em Gerar. O sistema cria um código único que você envia para o cliente.
        </span>
        <input type="hidden" name="codigo" value={codigo} />
        <div className="codigo-linha">
          <div className={codigo ? "codigo-caixa mono preenchido" : "codigo-caixa mono"} aria-live="polite">
            {codigo || "BR _ _ _ _ _ _ _ _ _ CG"}
          </div>
          <button
            type="button"
            className="btn btn-escuro"
            onClick={() => {
              setCodigo(gerarCodigo());
              setCopiado(false);
            }}
          >
            {codigo ? "Gerar outro" : "Gerar código"}
          </button>
          {codigo && (
            <button type="button" className="btn-contorno" onClick={copiar}>
              {copiado ? "Copiado" : "Copiar"}
            </button>
          )}
        </div>
      </div>
      {estado.erro && (
        <p role="alert" className="erro">
          {estado.erro}
        </p>
      )}
      <div className="acoes">
        <button type="submit" className="btn" disabled={enviando}>
          {enviando ? "Salvando…" : "Salvar pedido"}
        </button>
        <Link href="/painel" className="btn-contorno">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
