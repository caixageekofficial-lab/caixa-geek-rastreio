"use client";

import Link from "next/link";
import { useState } from "react";
import { CORES_ETAPA, nomeEtapa } from "@/lib/status";

export type Linha = {
  id: string;
  cliente: string;
  produto: string;
  codigo: string;
  /** Código real da transportadora (só a equipe vê). Vazio se não tiver. */
  codigoReal: string;
  etapa: number;
  quando: string;
  mensagem: string;
  /** Momento da última atualização (ms). */
  ultimaMs: number;
};

/** Quantos pedidos aparecem por página. */
const POR_PAGINA = 20;
/** Pedido "parado": sem atualização há mais que isso e ainda não entregue. */
const DIAS_PARADO = 2;
const DIA = 24 * 60 * 60 * 1000;

type Filtro = "todos" | "parados";

export function ListaPedidos({ linhas, agora }: { linhas: Linha[]; agora: number }) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [pagina, setPagina] = useState(0);

  const diasSem = (p: Linha) => Math.floor((agora - p.ultimaMs) / DIA);
  const parado = (p: Linha) => p.etapa < 4 && agora - p.ultimaMs > DIAS_PARADO * DIA;
  const parados = linhas.filter(parado);

  const b = busca.trim().toLowerCase();
  const base = filtro === "parados" ? [...parados].sort((x, y) => x.ultimaMs - y.ultimaMs) : linhas;
  const visiveis = base.filter(
    (p) => !b || `${p.cliente} ${p.produto} ${p.codigo} ${p.codigoReal}`.toLowerCase().includes(b),
  );

  const totalPaginas = Math.max(1, Math.ceil(visiveis.length / POR_PAGINA));
  const atual = Math.min(pagina, totalPaginas - 1);
  const daPagina = visiveis.slice(atual * POR_PAGINA, (atual + 1) * POR_PAGINA);

  function trocarFiltro(f: Filtro) {
    setFiltro(f);
    setPagina(0);
  }

  return (
    <>
      <div className="lista-filtros">
        <label htmlFor="filtro" className="sr-only">
          Buscar pedido
        </label>
        <input
          id="filtro"
          className="campo-texto"
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value);
            setPagina(0);
          }}
          placeholder="Buscar por cliente, produto ou código"
        />
        <div className="filtro-botoes" role="group" aria-label="Mostrar">
          <button
            type="button"
            className="filtro"
            aria-pressed={filtro === "todos"}
            onClick={() => trocarFiltro("todos")}
          >
            Todos<span className="filtro-num">{linhas.length}</span>
          </button>
          <button
            type="button"
            className="filtro filtro-alerta"
            aria-pressed={filtro === "parados"}
            onClick={() => trocarFiltro("parados")}
          >
            Sem atualização há +{DIAS_PARADO} dias<span className="filtro-num">{parados.length}</span>
          </button>
        </div>
      </div>
      {filtro === "parados" && parados.length > 0 && (
        <span className="campo-ajuda">
          Pedidos ainda não entregues com a última atualização há mais de {DIAS_PARADO} dias. Os mais
          antigos aparecem primeiro.
        </span>
      )}
      <div className="cartao tabela-caixa">
        {linhas.length === 0 ? (
          <p className="vazio">
            Nenhum pedido ainda. Clique em <b>Novo pedido</b> para criar o primeiro.
          </p>
        ) : filtro === "parados" && parados.length === 0 ? (
          <p className="vazio">Tudo em dia: nenhum pedido sem atualização há mais de {DIAS_PARADO} dias.</p>
        ) : visiveis.length === 0 ? (
          <p className="vazio">Nenhum pedido encontrado para “{busca}”.</p>
        ) : (
          <table className="tabela">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Produto</th>
                <th>Código</th>
                <th>Situação</th>
                <th>Última atualização</th>
                <th>
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {daPagina.map((p) => {
                const [fundo, cor] = CORES_ETAPA[p.etapa] ?? CORES_ETAPA[0];
                const dias = diasSem(p);
                return (
                  <tr key={p.id}>
                    <td className="cel-cliente" data-rotulo="Cliente">
                      {p.cliente}
                    </td>
                    <td data-rotulo="Produto">{p.produto}</td>
                    <td className="cel-codigo mono" data-rotulo="Código">
                      {p.codigo}
                      {p.codigoReal && <span className="cel-real">Real: {p.codigoReal}</span>}
                    </td>
                    <td data-rotulo="Situação">
                      <span className="chip" style={{ background: fundo, color: cor }}>
                        {nomeEtapa(p.etapa)}
                      </span>
                    </td>
                    <td data-rotulo="Última atualização">
                      {p.quando}
                      <br />
                      <span className="cel-onde">{p.mensagem}</span>
                      {parado(p) && (
                        <>
                          <br />
                          <span className="parado">Parado há {dias} dias</span>
                        </>
                      )}
                    </td>
                    <td className="cel-acao">
                      <Link href={`/painel/pedido/${p.id}`} className="btn-contorno btn-pequeno">
                        Atualizar rastreio
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
      {visiveis.length > POR_PAGINA && (
        <nav className="paginas" aria-label="Páginas">
          <span>
            Mostrando {atual * POR_PAGINA + 1} a {Math.min((atual + 1) * POR_PAGINA, visiveis.length)} de{" "}
            {visiveis.length}
          </span>
          <div className="paginas-botoes">
            <button
              type="button"
              className="btn-contorno btn-pequeno"
              disabled={atual === 0}
              onClick={() => setPagina(atual - 1)}
            >
              ← Anterior
            </button>
            <button
              type="button"
              className="btn-contorno btn-pequeno"
              disabled={atual >= totalPaginas - 1}
              onClick={() => setPagina(atual + 1)}
            >
              Próxima →
            </button>
          </div>
        </nav>
      )}
    </>
  );
}
