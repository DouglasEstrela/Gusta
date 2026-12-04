import Link from "next/link";
import { TaskItem } from "@/features/tarefas/components/task-item";
import type { HomeData } from "@/features/inicio/queries";
import {
  HomeBlockUnavailable,
  readHomeData,
} from "@/features/inicio/components/home-block-state";

export async function HomeToday({
  data: dataPromise,
}: {
  data: Promise<HomeData>;
}) {
  const data = await readHomeData(dataPromise);
  if (!data) return <HomeBlockUnavailable />;
  if (!data.hasTasks) return null;
  return (
    <section aria-labelledby="home-today-title" className="home-block">
      <div className="home-block-heading">
        <h2 id="home-today-title">Hoje e atrasadas</h2>
        <Link href="/tarefas?prazo=hoje">Ver todas</Link>
      </div>
      {data.todayAndOverdue.length ? (
        <ul className="task-list">
          {data.todayAndOverdue.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              timezone={data.timezone}
              returnTo="/"
              showQuadrant
            />
          ))}
        </ul>
      ) : (
        <p>Nada com prazo para hoje.</p>
      )}
    </section>
  );
}
