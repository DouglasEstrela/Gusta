import Link from "next/link";
import { quadrants } from "@/features/tarefas/quadrants";

export function HomeEmptyState() {
  return (
    <section aria-labelledby="home-empty-title" className="home-empty-state">
      <h2 id="home-empty-title">Comece por uma tarefa</h2>
      <p>
        A Matriz ajuda a decidir o que fazer agora e o que planejar para depois.
        Organize cada tarefa conforme a importância e a urgência.
      </p>
      <ul>
        {quadrants.map((quadrant) => (
          <li key={quadrant.key}>
            <strong>{quadrant.name}:</strong> {quadrant.description}.
          </li>
        ))}
      </ul>
      <p className="home-actions">
        <Link className="button-link" href="/tarefas/nova">
          Criar primeira tarefa
        </Link>
        <Link href="/caixa-de-entrada">Capturar na caixa de entrada</Link>
      </p>
    </section>
  );
}
