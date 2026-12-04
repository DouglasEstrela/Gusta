"use client";

export default function LojaError({ reset }: { reset: () => void }) {
  return (
    <div>
      <h1>Não foi possível carregar a Loja.</h1>
      <p>Tente novamente em instantes.</p>
      <button onClick={reset} type="button">
        Tentar novamente
      </button>
    </div>
  );
}
