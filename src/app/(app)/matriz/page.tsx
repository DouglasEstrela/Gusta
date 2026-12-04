import type { Metadata } from "next";
import Link from "next/link";
import { getTasks } from "@/features/tarefas/queries";
import { quadrants } from "@/features/tarefas/quadrants";
import { QuickTaskForm } from "@/features/tarefas/components/task-form";
import { TaskItem } from "@/features/tarefas/components/task-item";

export const metadata: Metadata = { title: "Matriz" };

export default async function MatrizPage({
  searchParams,
}: {
  searchParams: Promise<{ concluidas?: string }>;
}) {
  const params = await searchParams;
  const showDone = params.concluidas === "1";
  const { tasks, timezone } = await getTasks({
    status: showDone ? "all" : "pending",
  });
  const pending = tasks.filter((task) => task.status === "pending");
  const done = tasks.filter(
    (task) => task.status === "done" && task.quadrant !== null,
  );

  return (
    <>
      <h1>Matriz</h1>
      <p>Organize tarefas por importância e urgência.</p>
      <div className="matrix-grid">
        {quadrants.map((quadrant) => {
          const items = pending.filter(
            (task) => task.quadrant === quadrant.key,
          );
          return (
            <section
              key={quadrant.key}
              className="matrix-quadrant"
              aria-labelledby={`quadrant-${quadrant.key}`}
            >
              <h2 id={`quadrant-${quadrant.key}`}>{quadrant.name}</h2>
              <p>
                {quadrant.description} · {items.length} pendentes
              </p>
              {items.length ? (
                <ul className="task-list">
                  {items.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      timezone={timezone}
                      returnTo="/matriz"
                    />
                  ))}
                </ul>
              ) : (
                <p>Nada aqui por enquanto.</p>
              )}
              <h3>Adicionar neste quadrante</h3>
              <QuickTaskForm quadrant={quadrant.key} />
            </section>
          );
        })}
      </div>
      <p>
        <Link href={showDone ? "/matriz" : "/matriz?concluidas=1"}>
          {showDone ? "Ocultar concluídas" : "Mostrar concluídas"}
        </Link>
      </p>
      {showDone && (
        <section>
          <h2>Tarefas concluídas</h2>
          {done.length ? (
            <ul className="task-list">
              {done.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  timezone={timezone}
                  returnTo="/matriz?concluidas=1"
                />
              ))}
            </ul>
          ) : (
            <p>Nenhuma tarefa concluída nos quadrantes.</p>
          )}
        </section>
      )}
    </>
  );
}
