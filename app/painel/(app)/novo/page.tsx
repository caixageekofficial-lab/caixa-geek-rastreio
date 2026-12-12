import Link from "next/link";
import { NovoPedidoForm } from "./form";

export default function NovoPedidoPage() {
  return (
    <div className="pilha" style={{ maxWidth: 640 }}>
      <Link href="/painel" className="voltar">
        ← Voltar para pedidos
      </Link>
      <h1 className="painel-h1">Novo pedido</h1>
      <NovoPedidoForm />
    </div>
  );
}
