/**
 * Mensagens de rastreio.
 *
 * Cada atualização tem:
 *  - mensagem: o texto que o cliente lê (ex.: "Seu pedido chegou ao centro logístico: Curitiba - PR")
 *  - etapa: em qual das 5 etapas da barra de progresso ela fica (0 a 4)
 *
 * Para adicionar ou mudar uma mensagem pronta, edite a lista MODELOS abaixo.
 * Onde aparece {cidade}, o painel pede a cidade e a UF e troca por "Curitiba - PR".
 * Nenhuma mensagem cita país de origem.
 */

/** As 5 etapas da barra de progresso na página do cliente. */
export const ETAPAS = ["Pedido criado", "Em preparação", "Em trânsito", "Saiu para entrega", "Entregue"];

/** Mensagem criada automaticamente quando o pedido é salvo (na hora em que o código é gerado). */
export const MENSAGEM_INICIAL = "Seu pedido foi criado";

export type Modelo = { id: string; texto: string; etapa: number };

export const GRUPOS: { nome: string; modelos: Modelo[] }[] = [
  {
    nome: "Preparação",
    modelos: [
      { id: "pagamento", texto: "Pagamento confirmado", etapa: 0 },
      { id: "preparando", texto: "O seu pedido está sendo preparado para envio.", etapa: 1 },
      { id: "separacao", texto: "Seu pedido está em separação.", etapa: 1 },
      {
        id: "armazem",
        texto: "Recebemos o seu pedido no nosso armazém e estamos preparando para envio.",
        etapa: 1,
      },
      { id: "enviado", texto: "O vendedor enviou seu pedido.", etapa: 1 },
    ],
  },
  {
    nome: "Transporte",
    modelos: [
      { id: "saiu-armazem", texto: "Seu pedido saiu do armazém e foi entregue à transportadora.", etapa: 2 },
      { id: "coletado", texto: "Seu pedido foi coletado pela transportadora.", etapa: 2 },
      { id: "transito", texto: "Seu pedido está em trânsito.", etapa: 2 },
      { id: "chegou-centro", texto: "Seu pedido chegou ao centro logístico: {cidade}", etapa: 2 },
      { id: "saiu-centro", texto: "Seu pedido saiu do centro logístico: {cidade}", etapa: 2 },
      {
        id: "proxima-etapa",
        texto: "O pedido chegou ao centro de {cidade} e segue para a próxima etapa.",
        etapa: 2,
      },
      {
        id: "separacao-centro",
        texto: "O pedido está em separação no centro logístico, novas atualizações em até 1 dia.",
        etapa: 2,
      },
      { id: "unidade-entrega", texto: "Seu pedido chegou à unidade de entrega: {cidade}", etapa: 2 },
    ],
  },
  {
    nome: "Entrega",
    modelos: [
      { id: "saiu-entrega", texto: "Seu pedido saiu para entrega.", etapa: 3 },
      {
        id: "nao-realizada",
        texto: "Tentativa de entrega não realizada. Uma nova tentativa será feita.",
        etapa: 3,
      },
      { id: "entregue", texto: "Seu pedido foi entregue. Aproveite!", etapa: 4 },
    ],
  },
];

export const MODELOS: Modelo[] = GRUPOS.flatMap((g) => g.modelos);

export function precisaCidade(texto: string) {
  return texto.includes("{cidade}");
}

/** Troca {cidade} por "Curitiba - PR". */
export function preencherCidade(texto: string, cidade: string, uf: string) {
  const c = cidade.trim();
  const u = uf.trim().toUpperCase();
  const valor = c ? (u ? `${c} - ${u}` : c) : "{cidade}";
  return texto.replaceAll("{cidade}", valor);
}

export function nomeEtapa(etapa: number) {
  return ETAPAS[etapa] ?? ETAPAS[0];
}

/** Cores da etiqueta de etapa na lista do painel: [fundo, texto]. */
export const CORES_ETAPA: [string, string][] = [
  ["#EEEEF1", "#4A4A52"],
  ["#E4E4E9", "#2E2E33"],
  ["#F0E8FE", "#5B1FC0"],
  ["#8639F4", "#FFFFFF"],
  ["#E3F3EA", "#1D6B40"],
];
