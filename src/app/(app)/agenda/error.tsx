"use client";

export default function AgendaError({ reset }: { reset: () => void }) {
  return (
    <section role="alert">
      <h1>Não foi possível abrir a agenda.</h1>
      <button type="button" onClick={reset}>
        Tentar novamente
      </button>
    </section>
  );
}
