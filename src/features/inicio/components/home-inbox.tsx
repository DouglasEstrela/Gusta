import Link from "next/link";
import { QuickTaskForm } from "@/features/tarefas/components/task-form";
import { TaskItem } from "@/features/tarefas/components/task-item";
import type { HomeData } from "@/features/inicio/queries";
import {
  HomeBlockUnavailable,
  readHomeData,
} from "@/features/inicio/components/home-block-state";
import { HomeEmptyState } from "@/features/inicio/components/home-empty-state";

export async function HomeInbox({
  data: dataPromise,
}: {
  data: Promise<HomeData>;
}) {
  const data = await readHomeData(dataPromise);
  if (!data) return <HomeBlockUnavailable />;
  if (!data.hasTasks) return <HomeEmptyState />;
  return (
    <section aria-labelledby="home-inbox-title" className="home-block">
      <div className="home-block-heading">
        <h2 id="home-inbox-title">Caixa de entrada · {data.inbox.count}</h2>
        <Link href="/caixa-de-entrada">Classificar</Link>
      </div>
      <QuickTaskForm placeholder="Capturar uma tarefa" />
      {data.inbox.tasks.length ? (
        <ul className="task-list">
          {data.inbox.tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              timezone={data.timezone}
              returnTo="/"
            />
          ))}
        </ul>
      ) : (
        <p>Caixa de entrada vazia.</p>
      )}
    </section>
  );
}
