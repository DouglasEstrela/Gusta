import type { Metadata } from "next";
import { TaskForm } from "@/features/tarefas/components/task-form";

export const metadata: Metadata = { title: "Nova tarefa" };

function safeOrigin(value?: string) {
  if (value === "/") return value;
  return value &&
    ["/matriz", "/tarefas", "/caixa-de-entrada"].some(
      (path) => value === path || value.startsWith(`${path}?`),
    )
    ? value
    : "/tarefas";
}

export default async function NovaTarefaPage({
  searchParams,
}: {
  searchParams: Promise<{ origem?: string }>;
}) {
  const { origem } = await searchParams;
  return (
    <>
      <h1>Nova tarefa</h1>
      <TaskForm returnTo={safeOrigin(origem)} />
    </>
  );
}
