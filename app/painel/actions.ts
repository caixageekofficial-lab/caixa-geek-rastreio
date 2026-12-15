"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { codigoValido } from "@/lib/codigo";
import { paraTimestamp } from "@/lib/datas";
import { MENSAGEM_INICIAL } from "@/lib/status";
import { PASSOS_ROTEIRO } from "@/lib/roteiro";

export type Estado = { erro?: string };

function texto(form: FormData, nome: string) {
  const v = form.get(nome);
  return typeof v === "string" ? v.trim() : "";
}

/** Código real da transportadora: tira espaços e deixa em maiúsculas. Vazio = sem código. */
function limparCodigoReal(v: string) {
  return v.replace(/\s+/g, "").toUpperCase();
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
  const codigoReal = limparCodigoReal(texto(form, "codigo_real"));

  if (codigoReal.length > 60) return { erro: "O código real está muito longo (máximo 60 caracteres)." };
  if (!cliente || !produto || !codigo)
    return { erro: "Preencha nome, produto e gere o código antes de salvar." };
  if (!codigoValido(codigo)) return { erro: "Código inválido. Clique em Gerar outro." };

  const { data: pedido, error } = await supabase
    .from("pedidos")
    .insert({ cliente, produto, codigo, codigo_real: codigoReal || null })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505")
      return { erro: "Esse código já existe. Clique em Gerar outro e salve de novo." };
    return { erro: "Não foi possível salvar. Tente de novo." };
  }

  await supabase.from("eventos").insert({ pedido_id: pedido.id, mensagem: MENSAGEM_INICIAL, etapa: 0 });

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

export type EstadoCodigoReal = { erro?: string; ok?: number };

export async function salvarCodigoReal(_: EstadoCodigoReal, form: FormData): Promise<EstadoCodigoReal> {
  const supabase = await exigirAdmin();
  const id = texto(form, "id");
  const codigoReal = limparCodigoReal(texto(form, "codigo_real"));
  if (codigoReal.length > 60) return { erro: "O código está muito longo (máximo 60 caracteres)." };

  const { error } = await supabase
    .from("pedidos")
    .update({ codigo_real: codigoReal || null })
    .eq("id", id);
  if (error) return { erro: "Não foi possível salvar. Tente de novo." };

  revalidatePath(`/painel/pedido/${id}`);
  revalidatePath("/painel");
  return { ok: Date.now() };
}

/* ---------------- Atualizações do rastreio ---------------- */

export async function publicarEvento(_: Estado, form: FormData): Promise<Estado> {
  const supabase = await exigirAdmin();
  const pedidoId = texto(form, "pedido_id");
  const mensagem = texto(form, "mensagem").replace(/\s+/g, " ");
  const etapa = Number(texto(form, "etapa"));
  const nota = texto(form, "nota");
  let quando = paraTimestamp(texto(form, "data"), texto(form, "hora"));
  // O formulário só tem minutos. Se a pessoa deixou "agora", usamos a hora exata,
  // para a atualização nova ficar sempre por cima das anteriores no histórico.
  if (quando && Math.abs(Date.now() - new Date(quando).getTime()) < 2 * 60 * 1000) {
    quando = new Date().toISOString();
  }

  if (!mensagem) return { erro: "Escolha uma mensagem pronta ou escreva a sua." };
  if (mensagem.includes("{destino}")) return { erro: "Falta preencher o destino." };
  if (mensagem.length > 300) return { erro: "A mensagem está muito longa (máximo 300 letras)." };
  if (!Number.isInteger(etapa) || etapa < 0 || etapa > 4) return { erro: "Escolha a etapa da barra." };
  if (!quando) return { erro: "Confira a data e a hora." };

  const { data: pedido } = await supabase.from("pedidos").select("cliente").eq("id", pedidoId).single();
  if (!pedido) return { erro: "Pedido não encontrado." };

  const { error } = await supabase.from("eventos").insert({
    pedido_id: pedidoId,
    mensagem,
    etapa,
    nota: nota || null,
    ocorrido_em: quando,
  });
  if (error) return { erro: "Não foi possível publicar. Tente de novo." };

  revalidatePath("/painel");
  const aviso = `Atualização publicada no rastreio de ${pedido.cliente}: “${mensagem}”`;
  redirect(`/painel?aviso=${encodeURIComponent(aviso)}`);
}

export async function apagarEvento(form: FormData) {
  const supabase = await exigirAdmin();
  const id = texto(form, "id");
  const pedidoId = texto(form, "pedido_id");
  await supabase.from("eventos").delete().eq("id", id);
  revalidatePath(`/painel/pedido/${pedidoId}`);
}

export type EstadoEdicao = { erro?: string; ok?: number };

export async function editarEvento(_: EstadoEdicao, form: FormData): Promise<EstadoEdicao> {
  const supabase = await exigirAdmin();
  const id = texto(form, "id");
  const pedidoId = texto(form, "pedido_id");
  const mensagem = texto(form, "mensagem").replace(/\s+/g, " ");
  const etapa = Number(texto(form, "etapa"));
  const nota = texto(form, "nota");
  const original = texto(form, "original");
  const data = texto(form, "data");
  const horaTxt = texto(form, "hora");
  let quando = paraTimestamp(data, horaTxt);
  // Se a data e a hora não mudaram, mantém o horário exato (com segundos) para não mexer na ordem.
  if (
    quando &&
    original &&
    texto(form, "data_original") === data &&
    texto(form, "hora_original") === horaTxt
  ) {
    quando = original;
  }

  if (!mensagem) return { erro: "A mensagem não pode ficar vazia." };
  if (mensagem.length > 300) return { erro: "A mensagem está muito longa (máximo 300 letras)." };
  if (!Number.isInteger(etapa) || etapa < 0 || etapa > 4) return { erro: "Escolha a etapa da barra." };
  if (!quando) return { erro: "Confira a data e a hora." };

  const { error } = await supabase
    .from("eventos")
    .update({ mensagem, etapa, nota: nota || null, ocorrido_em: quando })
    .eq("id", id)
    .eq("pedido_id", pedidoId);
  if (error) return { erro: "Não foi possível salvar. Tente de novo." };

  revalidatePath(`/painel/pedido/${pedidoId}`);
  revalidatePath("/painel");
  return { ok: Date.now() };
}

/* ---------------- Roteiro automático até a chegada no Brasil ---------------- */

export type EstadoRoteiro = { erro?: string; ok?: number; lancadas?: number };

/**
 * Recebe os passos escolhidos na prévia ("passo_3" = "2026-12-10T14:32").
 * O texto e a etapa vêm sempre da lista fixa do roteiro, nunca do formulário.
 */
export async function lancarRoteiro(_: EstadoRoteiro, form: FormData): Promise<EstadoRoteiro> {
  const supabase = await exigirAdmin();
  const pedidoId = texto(form, "pedido_id");

  const limite = Date.now() + 2 * 60 * 1000;
  const itens: { pedido_id: string; mensagem: string; etapa: number; ocorrido_em: string }[] = [];
  for (let i = 0; i < PASSOS_ROTEIRO.length; i++) {
    if (!form.has(`incluir_${i}`)) continue;
    const quando = paraTimestamp(texto(form, `data_${i}`), texto(form, `hora_${i}`));
    if (!quando) return { erro: `Confira a data e a hora de “${PASSOS_ROTEIRO[i].mensagem}”.` };
    if (new Date(quando).getTime() > limite)
      return { erro: `“${PASSOS_ROTEIRO[i].mensagem}” está com data no futuro. Desmarque ou mude a data.` };
    itens.push({ pedido_id: pedidoId, ...PASSOS_ROTEIRO[i], ocorrido_em: quando });
  }
  if (itens.length === 0) return { erro: "Marque pelo menos uma atualização para lançar." };

  const { data: pedido } = await supabase
    .from("pedidos")
    .select("id, eventos(mensagem)")
    .eq("id", pedidoId)
    .maybeSingle();
  if (!pedido) return { erro: "Pedido não encontrado." };

  // Não repete o que já está publicado (ex.: se clicarem duas vezes).
  const jaTem = new Set((pedido.eventos as { mensagem: string }[]).map((e) => e.mensagem));
  const novos = itens.filter((it) => !jaTem.has(it.mensagem));
  if (novos.length === 0) return { erro: "Essas atualizações já estão publicadas." };

  const { error } = await supabase.from("eventos").insert(novos);
  if (error) return { erro: "Não foi possível lançar o roteiro. Tente de novo." };

  revalidatePath(`/painel/pedido/${pedidoId}`);
  revalidatePath("/painel");
  return { ok: Date.now(), lancadas: novos.length };
}
