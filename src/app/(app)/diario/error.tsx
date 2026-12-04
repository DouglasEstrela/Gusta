"use client";

export default function DiaryError({
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <section role="alert">
      <h1>Não foi possível carregar o diário</h1>
      <p>Tente novamente.</p>
      <button type="button" onClick={reset}>
        Tentar novamente
      </button>
    </section>
  );
}
