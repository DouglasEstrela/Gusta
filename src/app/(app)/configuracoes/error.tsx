"use client";

export default function SettingsError({ reset }: { reset: () => void }) {
  return (
    <section role="alert">
      <h1>Não foi possível carregar as configurações</h1>
      <p>Tente novamente em instantes.</p>
      <button type="button" onClick={reset}>
        Tentar novamente
      </button>
    </section>
  );
}
