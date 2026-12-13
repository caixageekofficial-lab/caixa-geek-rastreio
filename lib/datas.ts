const FUSO = "America/Sao_Paulo";

function partes(iso: string) {
  const d = new Date(iso);
  const p = new Intl.DateTimeFormat("pt-BR", {
    timeZone: FUSO,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const v = (t: string) => p.find((x) => x.type === t)?.value ?? "";
  return { dia: v("day"), mes: v("month"), ano: v("year"), hora: v("hour"), min: v("minute") };
}

/** "12/12" */
export function diaMes(iso: string) {
  const p = partes(iso);
  return `${p.dia}/${p.mes}`;
}

/** "09:14" */
export function hora(iso: string) {
  const p = partes(iso);
  return `${p.hora}:${p.min}`;
}

/** "12/12 às 09:14" */
export function dataHora(iso: string) {
  return `${diaMes(iso)} às ${hora(iso)}`;
}

/** Data e hora de agora no horário de Brasília, no formato dos campos do formulário. */
export function agoraParaFormulario() {
  const p = partes(new Date().toISOString());
  return { data: `${p.ano}-${p.mes}-${p.dia}`, hora: `${p.hora}:${p.min}` };
}

/** Junta "2026-12-12" + "14:30" no horário de Brasília (UTC-3, sem horário de verão). */
export function paraTimestamp(data: string, horaTxt: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !/^\d{2}:\d{2}$/.test(horaTxt)) return null;
  const d = new Date(`${data}T${horaTxt}:00-03:00`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** Data e hora de um evento já publicado, no formato dos campos do formulário. */
export function paraFormulario(iso: string) {
  const p = partes(iso);
  return { data: `${p.ano}-${p.mes}-${p.dia}`, hora: `${p.hora}:${p.min}` };
}
