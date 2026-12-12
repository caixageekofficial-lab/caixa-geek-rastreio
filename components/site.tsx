import Link from "next/link";
import { LOJA_URL } from "@/lib/config";

/** Abre links para fora do site em uma aba nova. */
export const ABA_NOVA = { target: "_blank", rel: "noopener noreferrer" } as const;

export function Topo() {
  return (
    <>
      <div className="faixa-roxa">Rastreio oficial dos pedidos CaixaGeek</div>
      <header className="topo">
        <div className="container topo-conteudo">
          <Link href="/" className="topo-logo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="CaixaGeek" width={108} height={60} />
          </Link>
          <nav className="topo-links" aria-label="Links da loja">
            <Link href="/atendimento" className="topo-link">
              Central de
              <br />
              <b>Atendimento</b>
            </Link>
            <a href={LOJA_URL} className="topo-link" {...ABA_NOVA}>
              Voltar para
              <br />
              <b>a loja</b>
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}

export function Rodape() {
  return (
    <footer className="rodape">
      <div className="container rodape-conteudo">
        <span>CaixaGeek | Colecionáveis e cultura pop</span>
        <span>
          Dúvidas sobre a entrega? <Link href="/atendimento">Fale com a gente</Link>
        </span>
      </div>
    </footer>
  );
}
