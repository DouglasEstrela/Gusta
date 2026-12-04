"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main>
      <h1>Algo deu errado</h1>
      <p>Ocorreu um erro ao carregar esta página.</p>
      <button onClick={reset} type="button">
        Tentar novamente
      </button>
    </main>
  );
}
