import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>Página não encontrada</h1>
      <p>Não foi possível encontrar esta página.</p>
      <Link href="/">Voltar para o Início</Link>
    </main>
  );
}
