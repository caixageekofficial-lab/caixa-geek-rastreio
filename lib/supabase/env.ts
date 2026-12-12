/**
 * Lê as chaves públicas do Supabase.
 * Aceita tanto a "publishable key" (nova) quanto a "anon key" (antiga),
 * porque a integração da Vercel com o Supabase cria a segunda automaticamente.
 */
export function supabaseUrl(): string {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) throw new Error("Falta a variável NEXT_PUBLIC_SUPABASE_URL (veja o README).");
  return url;
}

export function supabaseKey(): string {
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!key)
    throw new Error(
      "Falta a variável NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (ou NEXT_PUBLIC_SUPABASE_ANON_KEY). Veja o README.",
    );
  return key;
}
