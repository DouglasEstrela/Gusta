import type { Metadata } from "next";
import { getTasks } from "@/features/tarefas/queries";
import { QuickTaskForm } from "@/features/tarefas/components/task-form";
import { TaskItem } from "@/features/tarefas/components/task-item";

export const metadata: Metadata = { title: "Caixa de entrada" };

export default async function CaixaDeEntradaPage() {
  const { tasks, timezone } = await getTasks({ quadrant: "inbox" });
  return (
    <>
      <h1>Caixa de entrada</h1>
      <p>Capture uma tarefa agora e classifique depois.</p>
      <QuickTaskForm placeholder="O que surgiu?" />
      {tasks.length ? (
        <ul className="task-list">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              timezone={timezone}
              returnTo="/caixa-de-entrada"
            />
          ))}
        </ul>
      ) : (
        <p>Capture aqui o que surgir; classifique depois.</p>
      )}
    </>
  );
}
