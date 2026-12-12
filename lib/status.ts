export const STATUS_INICIAL = "Pedido confirmado";

/** Opções que a equipe escolhe ao atualizar um pedido (com o texto de ajuda). */
export const OPCOES_STATUS = [
  { nome: "Postado", ajuda: "O fornecedor despachou ou entregou o pacote à transportadora." },
  { nome: "Em trânsito", ajuda: "O pacote está viajando entre cidades." },
  { nome: "Chegou na unidade de entrega", ajuda: "Chegou na cidade do cliente." },
  { nome: "Saiu para entrega", ajuda: "Está com o entregador. Chega hoje." },
  { nome: "Entrega não realizada", ajuda: "Tentaram entregar e não deu (ninguém em casa, endereço)." },
  { nome: "Entregue", ajuda: "O cliente recebeu. Encerra o rastreio." },
] as const;

export const TODOS_STATUS: string[] = [STATUS_INICIAL, ...OPCOES_STATUS.map((o) => o.nome)];

/** As 5 etapas da barra de progresso na página do cliente. */
export const ETAPAS = ["Pedido confirmado", "Postado", "Em trânsito", "Saiu para entrega", "Entregue"];

/** Em qual etapa da barra cada situação fica. */
export function etapaDoStatus(status: string): number {
  switch (status) {
    case "Pedido confirmado":
      return 0;
    case "Postado":
      return 1;
    case "Em trânsito":
    case "Chegou na unidade de entrega":
      return 2;
    case "Saiu para entrega":
    case "Entrega não realizada":
      return 3;
    case "Entregue":
      return 4;
    default:
      return 0;
  }
}

/** Cores da etiqueta de situação na lista do painel: [fundo, texto]. */
export const CORES_STATUS: Record<string, [string, string]> = {
  "Pedido confirmado": ["#EEEEF1", "#4A4A52"],
  Postado: ["#E4E4E9", "#2E2E33"],
  "Em trânsito": ["#F0E8FE", "#5B1FC0"],
  "Chegou na unidade de entrega": ["#F0E8FE", "#5B1FC0"],
  "Saiu para entrega": ["#8639F4", "#FFFFFF"],
  "Entrega não realizada": ["#FDECEC", "#A32020"],
  Entregue: ["#E3F3EA", "#1D6B40"],
};
