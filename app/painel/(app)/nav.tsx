"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavPainel() {
  const caminho = usePathname();
  const noNovo = caminho === "/painel/novo";
  return (
    <nav className="painel-nav" aria-label="Painel">
      <div className="container">
        <Link href="/painel" aria-current={!noNovo ? "page" : undefined}>
          Pedidos
        </Link>
        <Link href="/painel/novo" aria-current={noNovo ? "page" : undefined}>
          Novo pedido
        </Link>
      </div>
    </nav>
  );
}
