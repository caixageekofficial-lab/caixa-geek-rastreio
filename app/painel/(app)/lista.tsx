"use client";

import Link from "next/link";
import { useState } from "react";
import { CORES_ETAPA, nomeEtapa } from "@/lib/status";

export type Linha = {
  id: string;
  cliente: string;
  produto: string;
  codigo: string;
  etapa: number;
  quando: string;
  mensagem: string;
};

export function ListaPedidos({ linhas }: { linhas: Linha[] }) {
  const [filtro, setFiltro] = useState("");
  const f = filtro.trim().toLowerCase();
  const visiveis = linhas.filter(
    (p) => !f || `${p.cliente} ${p.produto} ${p.codigo}`.toLowerCase().includes(f),
  );

  return (
    <>
      <div>
        <label htmlFor="filtro" className="sr-only">
          Buscar pedido
        </label>
        <input
          id="filtro"
          className="campo-texto"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
          placeholder="Buscar por cliente, produto ou código"
          style={{ maxWidth: 420 }}
        />
      </div>
      <div className="cartao tabela-caixa">
        {linhas.length === 0 ? (
          <p className="vazio">
            Nenhum pedido ainda. Clique em <b>Novo pedido</b> para criar o primeiro.
          </p>
        ) : visiveis.length === 0 ? (
          <p className="vazio">Nenhum pedido encontrado para “{filtro}”.</p>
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
              {visiveis.map((p) => {
                const [fundo, cor] = CORES_ETAPA[p.etapa] ?? CORES_ETAPA[0];
                return (
                  <tr key={p.id}>
                    <td className="cel-cliente" data-rotulo="Cliente">
                      {p.cliente}
                    </td>
                    <td data-rotulo="Produto">{p.produto}</td>
                    <td className="cel-codigo mono" data-rotulo="Código">
                      {p.codigo}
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
    </>
  );
}
