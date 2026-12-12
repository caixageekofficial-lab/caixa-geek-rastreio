"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { codigoValido } from "@/lib/codigo";
import { LOCAL_LOJA } from "@/lib/config";
import { paraTimestamp } from "@/lib/datas";
import { OPCOES_STATUS, STATUS_INICIAL } from "@/lib/status";

export type Estado = { erro?: string };

function texto(form: FormData, nome: string) {
  const v = form.get(nome);
  return typeof v === "string" ? v.trim() : "";
}

/** Garante que quem chamou está logado e é da equipe. */
async function exigirAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/painel/login");
  const { data: admin } = await supabase.rpc("eh_admin");
  if (!admin) redirect("/painel");
  return supabase;
}

/* ---------------- Login ---------------- */

export async function entrar(_: Estado, form: FormData): Promise<Estado> {
  const email = texto(form, "email");
  const senha = typeof form.get("senha") === "string" ? (form.get("senha") as string) : "";
  if (!email || !senha) return { erro: "Preencha e-mail e senha." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) return { erro: "E-mail ou senha incorretos." };
  redirect("/painel");
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/painel/login");
}

/* ---------------- Pedidos ---------------- */

export async function criarPedido(_: Estado, form: FormData): Promise<Estado> {
  const supabase = await exigirAdmin();
  const cliente = texto(form, "cliente");
  const produto = texto(form, "produto");
  const codigo = texto(form, "codigo").toUpperCase();

  if (!cliente || !produto || !codigo)
    return { erro: "Preencha nome, produto e gere o código antes de salvar." };
  if (!codigoValido(codigo)) return { erro: "Código inválido. Clique em Gerar outro." };

  const { data: pedido, error } = await supabase
    .from("pedidos")
    .insert({ cliente, produto, codigo })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") return { erro: "Esse código já existe. Clique em Gerar outro e salve de novo." };
    return { erro: "Não foi possível salvar. Tente de novo." };
  }

  await supabase
    .from("eventos")
    .insert({ pedido_id: pedido.id, status: STATUS_INICIAL, local: LOCAL_LOJA });

  revalidatePath("/painel");
  const aviso = `Pedido de ${cliente} criado. Código ${codigo} pronto para enviar ao cliente.`;
  redirect(`/painel?aviso=${encodeURIComponent(aviso)}`);
}

export async function excluirPedido(form: FormData) {
  const supabase = await exigirAdmin();
  const id = texto(form, "id");
  const cliente = texto(form, "cliente");
  await supabase.from("pedidos").delete().eq("id", id);
  revalidatePath("/painel");
  redirect(`/painel?aviso=${encodeURIComponent(`Pedido de ${cliente} excluído.`)}`);
}

/* ---------------- Atualizações de localização ---------------- */

function cidadeUf(cidade: string, uf: string) {
  return `${cidade}/${uf.toUpperCase()}`;
}

export async function publicarEvento(_: Estado, form: FormData): Promise<Estado> {
  const supabase = await exigirAdmin();
  const pedidoId = texto(form, "pedido_id");
  const status = texto(form, "status");
  const cidade = texto(form, "cidade");
  const uf = texto(form, "uf");
  const destCidade = texto(form, "dest_cidade");
  const destUf = texto(form, "dest_uf");
  const nota = texto(form, "nota");
  let quando = paraTimestamp(texto(form, "data"), texto(form, "hora"));
  // O formulário só tem minutos. Se a pessoa deixou "agora", usamos a hora exata,
  // para a atualização nova ficar sempre por cima das anteriores no histórico.
  if (quando && Math.abs(Date.now() - new Date(quando).getTime()) < 2 * 60 * 1000) {
    quando = new Date().toISOString();
  }

  if (!OPCOES_STATUS.some((o) => o.nome === status)) return { erro: "Escolha o que aconteceu com o pedido." };
  const emTransito = status === "Em trânsito";
  if (!cidade || uf.length !== 2 || (emTransito && (!destCidade || destUf.length !== 2)))
    return { erro: "Falta a cidade e a UF (2 letras) para publicar." };
  if (!quando) return { erro: "Confira a data e a hora." };

  const local = emTransito
    ? `De ${cidadeUf(cidade, uf)} para ${cidadeUf(destCidade, destUf)}`
    : cidadeUf(cidade, uf);

  const { data: pedido } = await supabase.from("pedidos").select("cliente").eq("id", pedidoId).single();
  if (!pedido) return { erro: "Pedido não encontrado." };

  const { error } = await supabase.from("eventos").insert({
    pedido_id: pedidoId,
    status,
    local,
    nota: nota || null,
    ocorrido_em: quando,
  });
  if (error) return { erro: "Não foi possível publicar. Tente de novo." };

  revalidatePath("/painel");
  const aviso = `Atualização publicada no rastreio de ${pedido.cliente}: ${status}.`;
  redirect(`/painel?aviso=${encodeURIComponent(aviso)}`);
}

export async function apagarEvento(form: FormData) {
  const supabase = await exigirAdmin();
  const id = texto(form, "id");
  const pedidoId = texto(form, "pedido_id");
  await supabase.from("eventos").delete().eq("id", id);
  revalidatePath(`/painel/pedido/${pedidoId}`);
}
