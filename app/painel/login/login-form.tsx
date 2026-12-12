"use client";

import { useActionState, useState } from "react";
import { entrar, type Estado } from "../actions";

export function LoginForm() {
  const [estado, acao, enviando] = useActionState<Estado, FormData>(entrar, {});
  // Campo controlado: assim o e-mail não some se a senha estiver errada.
  const [email, setEmail] = useState("");
  return (
    <form action={acao} className="login-form">
      <div>
        <h1>Painel de rastreio</h1>
        <p>Área só da equipe da loja.</p>
      </div>
      <div className="campo">
        <label htmlFor="email">E-mail</label>
        <input
          id="email"
          name="email"
          type="email"
          className="campo-texto"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div className="campo">
        <label htmlFor="senha">Senha</label>
        <input
          id="senha"
          name="senha"
          type="password"
          className="campo-texto"
          autoComplete="current-password"
          required
        />
      </div>
      {estado.erro && (
        <p role="alert" className="erro">
          {estado.erro}
        </p>
      )}
      <button type="submit" className="btn" disabled={enviando}>
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
