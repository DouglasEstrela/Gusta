import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { taskIdSchema } from "@/features/tarefas/schemas";
import { getTaskById } from "@/features/tarefas/queries";
import { TaskForm } from "@/features/tarefas/components/task-form";

export const metadata: Metadata = { title: "Editar tarefa" };

function safeOrigin(value?: string) {
  if (value === "/") return value;
  return value &&
    ["/matriz", "/tarefas", "/caixa-de-entrada"].some(
      (path) => value === path || value.startsWith(`${path}?`),
    )
    ? value
    : "/tarefas";
}

export default async function EditarTarefaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ origem?: string }>;
}) {
  const [{ id }, { origem }] = await Promise.all([params, searchParams]);
  const validId = taskIdSchema.safeParse(id);
  if (!validId.success) notFound();
  const { task } = await getTaskById(validId.data);
  if (!task) notFound();
  return (
    <>
      <h1>Editar tarefa</h1>
      <TaskForm task={task} returnTo={safeOrigin(origem)} />
    </>
  );
}
