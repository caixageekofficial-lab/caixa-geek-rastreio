"use client";

/** Botão de envio que pergunta "tem certeza?" antes de apagar algo. */
export function BotaoConfirmar({
  pergunta,
  className,
  children,
}: {
  pergunta: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(pergunta)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
