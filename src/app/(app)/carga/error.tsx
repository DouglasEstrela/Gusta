"use client";

export default function CargaError({ reset }: { reset: () => void }) {
  return (
    <section role="alert">
      <h1>Não foi possível carregar a carga de atividades.</h1>
      <button type="button" onClick={reset}>
        Tentar novamente
      </button>
    </section>
  );
}
