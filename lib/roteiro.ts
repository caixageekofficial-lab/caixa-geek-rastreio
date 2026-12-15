/**
 * Roteiro automático até a chegada no Brasil.
 *
 * São as etapas de antes do pedido chegar ao Brasil, sempre SEM local e sem citar
 * país de origem, aeroporto ou alfândega. O painel espalha as datas a partir da
 * data da compra, com horários variados, e nunca cria nada no futuro.
 *
 * Para mudar os textos, edite a lista PASSOS_ROTEIRO.
 */

export type PassoRoteiro = { mensagem: string; etapa: number };

export const PASSOS_ROTEIRO: PassoRoteiro[] = [
  { mensagem: "Pagamento confirmado, seu pedido está sendo preparado.", etapa: 1 },
  { mensagem: "Produto em separação.", etapa: 1 },
  { mensagem: "Pedido embalado e aguardando coleta da transportadora.", etapa: 1 },
  { mensagem: "Objeto postado e coletado pela transportadora.", etapa: 2 },
  { mensagem: "Objeto aguardando consolidação de carga.", etapa: 2 },
  { mensagem: "Carga em preparação para embarque.", etapa: 2 },
  { mensagem: "Objeto em trânsito, por favor, aguarde.", etapa: 2 },
];

const HORA = 60 * 60 * 1000;
const DIA = 24 * HORA;
/** Brasília é UTC-3 o ano todo. */
const FUSO_MS = -3 * HORA;

/** Meia-noite (horário de Brasília) do dia de `ms`, somando `dias`. */
function meiaNoite(ms: number, dias: number) {
  const local = ms + FUSO_MS;
  return Math.floor(local / DIA) * DIA - FUSO_MS + dias * DIA;
}

function sortear(min: number, max: number, aleatorio: () => number) {
  return min + Math.floor(aleatorio() * (max - min + 1));
}

/** Um horário entre `deHora` e `ateHora` (horas cheias, Brasília) num dia `dias` depois de `ms`. */
function noDia(ms: number, dias: number, deHora: number, ateHora: number, aleatorio: () => number) {
  const minutos = sortear(deHora * 60, ateHora * 60 + 59, aleatorio);
  return meiaNoite(ms, dias) + minutos * 60 * 1000;
}

/**
 * Monta as datas do roteiro a partir da compra (`inicioIso`).
 * Devolve uma data (ISO) para cada passo, sempre em ordem crescente.
 */
export function montarRoteiro(inicioIso: string, aleatorio: () => number = Math.random): string[] {
  const inicio = new Date(inicioIso).getTime();
  const t: number[] = [];
  // 1. Pagamento confirmado: entre 15 min e 2 h depois da compra.
  t.push(inicio + sortear(15, 120, aleatorio) * 60 * 1000);
  // 2. Separação: no dia seguinte de manhã.
  t.push(noDia(t[0], 1, 8, 11, aleatorio));
  // 3. Embalado: mesma tarde ou na tarde seguinte.
  t.push(noDia(t[1], sortear(0, 1, aleatorio), 14, 18, aleatorio));
  // 4. Postado e coletado: 1 ou 2 dias depois, em horário comercial.
  t.push(noDia(t[2], sortear(1, 2, aleatorio), 9, 16, aleatorio));
  // 5. Consolidação de carga: no dia seguinte.
  t.push(noDia(t[3], 1, 7, 21, aleatorio));
  // 6. Preparação para embarque: 1 ou 2 dias depois.
  t.push(noDia(t[4], sortear(1, 2, aleatorio), 6, 21, aleatorio));
  // 7. Em trânsito: no dia seguinte.
  t.push(noDia(t[5], 1, 5, 22, aleatorio));

  // Garante a ordem (ex.: compra feita tarde da noite).
  for (let i = 1; i < t.length; i++) {
    if (t[i] <= t[i - 1] + 30 * 60 * 1000) t[i] = t[i - 1] + sortear(40, 150, aleatorio) * 60 * 1000;
  }
  return t.map((ms) => new Date(ms).toISOString());
}
