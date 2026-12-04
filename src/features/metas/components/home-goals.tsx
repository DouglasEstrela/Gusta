import Link from "next/link";
import { getActiveGoalsForHome } from "@/features/metas/queries";
import { goalProgress } from "@/features/metas/progress";

function formatDate(date: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

export async function HomeGoals() {
  const goals = await getActiveGoalsForHome();
  return (
    <section className="home-block" aria-labelledby="home-goals-title">
      <div className="home-block-heading">
        <h2 id="home-goals-title">Metas em andamento</h2>
        <Link href="/metas">Ver todas</Link>
      </div>
      {goals.length ? (
        <ul className="task-list">
          {goals.map((goal) => {
            const progress = goalProgress(
              goal.completedMilestones,
              goal.milestoneCount,
            );
            return (
              <li key={goal.id} className="task-item">
                <div className="task-item-content">
                  <Link href={`/metas/${goal.id}`} className="task-title">
                    {goal.title}
                  </Link>
                  {goal.target_date && (
                    <p>Data-alvo: {formatDate(goal.target_date)}</p>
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
      ) : (
        <p>
          Nenhuma meta ativa. <Link href="/metas/nova">Nova meta</Link>
        </p>
      )}
    </section>
  );
}
