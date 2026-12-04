import type { Metadata } from "next";
import Link from "next/link";
import { horizons } from "@/features/metas/horizons";
import { getGoals } from "@/features/metas/queries";
import { goalProgress } from "@/features/metas/progress";

export const metadata: Metadata = { title: "Metas" };
type SearchParams = Promise<{ status?: string | string[] }>;
const filters = [
  { key: "ativas", status: "active", label: "Ativas" },
  { key: "concluidas", status: "done", label: "Concluídas" },
  { key: "arquivadas", status: "archived", label: "Arquivadas" },
] as const;

function formatDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

export default async function GoalsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const requested = Array.isArray(params.status)
    ? params.status[0]
    : params.status;
  const filter = filters.find((item) => item.key === requested) ?? filters[0];
  const { goals, hasAnyGoals } = await getGoals(filter.status);
  return (
    <div className="home-page">
      <h1>Metas</h1>
      <nav aria-label="Filtrar metas" className="home-actions">
        {filters.map((item) => (
          <Link
            key={item.key}
            href={`/metas?status=${item.key}`}
            aria-current={item.key === filter.key ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      {goals.length === 0 ? (
        <section className="home-block">
          {filter.key === "ativas" && !hasAnyGoals ? (
            <>
              <p>
                Metas ajudam a acompanhar objetivos de curto, médio e longo
                prazo.
              </p>
              <Link href="/metas/nova">Nova meta</Link>
            </>
          ) : (
            <>
              <p>Nenhuma meta aqui.</p>
              <Link href="/metas?status=ativas">Ver metas ativas</Link>
            </>
          )}
        </section>
      ) : (
        horizons.map((horizon) => {
          const group = goals.filter((goal) => goal.horizon === horizon.key);
          if (!group.length) return null;
          return (
            <section
              className="home-block"
              key={horizon.key}
              aria-labelledby={`horizon-${horizon.key}`}
            >
              <h2 id={`horizon-${horizon.key}`}>{horizon.name}</h2>
              <ul className="task-list">
                {group.map((goal) => {
                  const progress = goalProgress(
                    goal.completedMilestones,
                    goal.milestoneCount,
                  );
                  return (
                    <li className="task-item" key={goal.id}>
                      <div className="task-item-content">
                        <Link href={`/metas/${goal.id}`} className="task-title">
                          {goal.title}
                        </Link>
                        {goal.target_date && (
                          <p>
                            Data-alvo: {formatDate(goal.target_date)}
                            {goal.overdue && (
                              <span className="task-overdue"> · Atrasada</span>
                            )}
                          </p>
                        )}
                        <p>{progress.label}</p>
                        {progress.total > 0 && (
                          <progress
                            value={progress.completed}
                            max={progress.total}
                            aria-label={`Progresso: ${progress.label}`}
                          />
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })
      )}
      <Link href="/metas/nova">Nova meta</Link>
    </div>
  );
}
