"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section>
      <h1>Não foi possível carregar os alarmes</h1>
      <p>Tente novamente.</p>
      <button onClick={reset} type="button">
        Tentar novamente
      </button>
    </section>
  );
}
