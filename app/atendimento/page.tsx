import type { Metadata } from "next";
import { ABA_NOVA, Rodape, Topo } from "@/components/site";
import { ATENDIMENTO } from "@/lib/config";

export const metadata: Metadata = {
  title: "Central de atendimento | CaixaGeek",
  description: "Telefone, WhatsApp, e-mail e horário de atendimento da CaixaGeek.",
};

function Icone({ d }: { d: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const TELEFONE =
  "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z";
const CONVERSA = "M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z";
const EMAIL = "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm18 2-10 7L2 6";
const RELOGIO = "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zm0-14v4l3 2";

export default function AtendimentoPage() {
  return (
    <div className="pagina">
      <Topo />
      <section className="busca">
        <div className="container busca-conteudo">
          <h1>Central de atendimento</h1>
          <p>Tem alguma dúvida sobre o seu pedido ou a entrega? Fale com a gente pelo canal que preferir.</p>
        </div>
      </section>

      <main className="container conteudo">
        <div className="contatos">
          <div className="cartao contato">
            <span className="contato-titulo">
              <Icone d={TELEFONE} />
              Telefone
            </span>
            <span className="contato-valor">{ATENDIMENTO.telefone}</span>
            <a href={ATENDIMENTO.telefoneLink} className="btn-contorno btn-pequeno">
              Ligar
            </a>
          </div>
          <div className="cartao contato">
            <span className="contato-titulo">
              <Icone d={CONVERSA} />
              WhatsApp
            </span>
            <span className="contato-valor">{ATENDIMENTO.whatsapp}</span>
            <a href={ATENDIMENTO.whatsappLink} className="btn btn-pequeno" {...ABA_NOVA}>
              Chamar no WhatsApp
            </a>
          </div>
          <div className="cartao contato">
            <span className="contato-titulo">
              <Icone d={EMAIL} />
              E-mail
            </span>
            <span className="contato-valor">{ATENDIMENTO.email}</span>
            <a href={`mailto:${ATENDIMENTO.email}`} className="btn-contorno btn-pequeno">
              Enviar e-mail
            </a>
          </div>
          <div className="cartao contato">
            <span className="contato-titulo">
              <Icone d={RELOGIO} />
              Horário de atendimento
            </span>
            {ATENDIMENTO.horario.map((h) => (
              <span key={h} className="contato-horario">
                {h}
              </span>
            ))}
          </div>
        </div>
      </main>

      <Rodape />
    </div>
  );
}
