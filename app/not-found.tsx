import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <div className="login">
      <div className="login-barra" />
      <div className="login-centro">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.webp" alt="CaixaGeek" width={151} height={84} />
        <div className="login-form">
          <h1>Página não encontrada</h1>
          <p>O endereço que você abriu não existe.</p>
          <Link href="/" className="btn">
            Rastrear um pedido
          </Link>
        </div>
      </div>
    </div>
  );
}
