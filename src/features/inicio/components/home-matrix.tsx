import Link from "next/link";
import { TaskItem } from "@/features/tarefas/components/task-item";
import type { HomeData } from "@/features/inicio/queries";
import {
  HomeBlockUnavailable,
  readHomeData,
} from "@/features/inicio/components/home-block-state";

export async function HomeMatrix({
  data: dataPromise,
}: {
  data: Promise<HomeData>;
}) {
  const data = await readHomeData(dataPromise);
  if (!data) return <HomeBlockUnavailable />;
  if (!data.hasTasks) return null;
  return (
    <section aria-labelledby="home-matrix-title" className="home-block">
      <div className="home-block-heading">
        <h2 id="home-matrix-title">Matriz</h2>
        <Link href="/matriz">Abrir Matriz</Link>
      </div>
      <div className="matrix-grid">
        {data.quadrants.map((quadrant) => (
          <section className="matrix-quadrant" key={quadrant.key}>
            <h3>{quadrant.name}</h3>
            <p>{quadrant.count} pendentes</p>
            {quadrant.tasks.length ? (
              <ul className="task-list">
                {quadrant.tasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    timezone={data.timezone}
                    returnTo="/"
                  />
                ))}
              </ul>
            ) : (
              <p>Nada aqui por enquanto.</p>
            )}
            <Link href={`/tarefas?quadrante=${quadrant.key}`}>Ver todas</Link>
          </section>
        ))}
      </div>
    </section>
  );
}
