"use client";

export default function ProfileError({ reset }: { reset: () => void }) {
  return (
    <section role="alert">
      <h1>Não foi possível carregar o perfil</h1>
      <p>Tente novamente em instantes.</p>
      <button type="button" onClick={reset}>
        Tentar novamente
      </button>
    </section>
  );
}
