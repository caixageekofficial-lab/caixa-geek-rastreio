/**
 * Mensagens de rastreio.
 *
 * Cada atualização tem:
 *  - mensagem: o texto que o cliente lê (ex.: "[Barueri - SP] Objeto em trânsito, por favor, aguarde.")
 *  - etapa: em qual das 5 etapas da barra de progresso ela fica (0 a 4)
 *
 * Formato padrão: "[Local] texto". O painel pede o local (ex.: "Barueri - SP") e coloca
 * entre colchetes no começo. Onde aparece {destino}, o painel pede o destino e escreve
 * "[Pernambuco]" no lugar.
 *
 * Para adicionar ou mudar uma mensagem pronta, edite a lista GRUPOS abaixo.
 *  - comLocal: true  → já vem com o último local usado no começo
 *  - comLocal: false → vem sem local (dá para colocar se quiser)
 * Nenhuma mensagem cita país de origem.
 */

/** As 5 etapas da barra de progresso na página do cliente. */
export const ETAPAS = ["Pedido criado", "Em preparação", "Em trânsito", "Saiu para entrega", "Entregue"];

/** Mensagem criada automaticamente quando o pedido é salvo (na hora em que o código é gerado). */
export const MENSAGEM_INICIAL = "Seu pedido foi criado";

export type Modelo = { id: string; texto: string; etapa: number; comLocal: boolean };

function m(id: string, texto: string, etapa: number, comLocal = true): Modelo {
  return { id, texto, etapa, comLocal };
}

export const GRUPOS: { nome: string; ajuda?: string; modelos: Modelo[] }[] = [
  {
    nome: "Preparação",
    modelos: [
      m("pagamento", "Pagamento confirmado.", 0, false),
      m("preparando", "O seu pedido está sendo preparado para envio.", 1, false),
      m("separacao", "Pedido em separação.", 1, false),
      m("armazem", "Recebemos o seu pedido no armazém e estamos preparando para envio.", 1, false),
      m("embalado", "Pedido embalado e aguardando coleta da transportadora.", 1, false),
      m("enviado", "O vendedor enviou seu pedido.", 1, false),
      m("coletado", "Objeto coletado pela transportadora.", 2),
    ],
  },
  {
    nome: "Processamento logístico",
    ajuda: "Para os dias em que o pedido está a caminho e não há novidade.",
    modelos: [
      m("processamento", "Objeto em processamento no centro de distribuição.", 2),
      m("consolidacao", "Objeto aguardando consolidação de carga.", 2),
      m("embarque", "Carga em preparação para embarque.", 2),
      m("embarcado", "Objeto embarcado, aguardando chegada ao próximo centro.", 2),
      m("transferencia", "Objeto em transferência entre unidades.", 2),
      m("tratamento", "Objeto em tratamento logístico, por favor, aguarde.", 2),
      m("documental", "Objeto em análise documental, nenhuma ação necessária.", 2),
      m("fiscalizacao", "Objeto em fiscalização de rotina, por favor, aguarde.", 2),
      m("liberado", "Objeto liberado, segue para distribuição.", 2),
      m("rota", "Objeto em rota de transferência, novas atualizações em breve.", 2),
      m("volume", "Alto volume de encomendas na unidade, seu pedido segue normalmente.", 2),
      m("atraso", "Atraso operacional na transferência, seu pedido segue normalmente.", 2),
      m(
        "separacao-centro",
        "O pedido está em separação no centro logístico, novas atualizações em até 1 dia.",
        2,
      ),
    ],
  },
  {
    nome: "Transporte",
    modelos: [
      m("transito", "Objeto em trânsito, por favor, aguarde.", 2),
      m("transito-destino", "Objeto em trânsito para {destino}, por favor, aguarde.", 2),
      m("encaminhado", "Objeto encaminhado para {destino}.", 2),
      m("recebido-tratamento", "Objeto recebido na unidade de tratamento.", 2),
      m("saiu-tratamento", "Objeto saiu da unidade de tratamento.", 2),
      m("centro-proxima", "Objeto chegou ao centro logístico e segue para a próxima etapa.", 2),
      m("recebido-distribuicao", "Objeto recebido na unidade de distribuição.", 2),
    ],
  },
  {
    nome: "Entrega",
    modelos: [
      m("saiu-entrega", "Objeto saiu para entrega ao destinatário.", 3),
      m("nao-realizada", "Tentativa de entrega não realizada, uma nova tentativa será feita.", 3),
      m("retirada", "Objeto aguardando retirada na unidade.", 3),
      m("entregue", "Objeto entregue ao destinatário.", 4),
    ],
  },
];

export const MODELOS: Modelo[] = GRUPOS.flatMap((g) => g.modelos);

export function precisaDestino(texto: string) {
  return texto.includes("{destino}");
}

/** Junta local, destino e texto no formato padrão: "[Barueri - SP] Objeto em trânsito para [Pernambuco]". */
export function montarMensagem(texto: string, local: string, destino: string) {
  const d = destino.trim();
  const corpo = texto.replaceAll("{destino}", d ? `[${d}]` : "{destino}");
  const l = local.trim();
  return l ? `[${l}] ${corpo}` : corpo;
}

/** Pega o local do começo de uma mensagem: "[Barueri - SP] ..." → "Barueri - SP". */
export function localDaMensagem(mensagem: string) {
  return mensagem.match(/^\[([^\]]+)\]/)?.[1].trim() ?? "";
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
