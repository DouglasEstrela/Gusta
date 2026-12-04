"use client";

export default function RecompensasError({ reset }: { reset: () => void }) {
  return (
    <section role="alert">
      <h1>Não foi possível carregar as recompensas.</h1>
      <button type="button" onClick={reset}>
        Tentar novamente
      </button>
    </section>
  );
}
