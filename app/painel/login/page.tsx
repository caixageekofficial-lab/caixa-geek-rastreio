import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar | Painel CaixaGeek", robots: { index: false } };

export default function LoginPage() {
  return (
    <div className="login">
      <div className="login-barra" />
      <div className="login-centro">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.webp" alt="CaixaGeek" width={151} height={84} />
        <LoginForm />
      </div>
    </div>
  );
}
