import type { Metadata } from "next";
import Link from "next/link";
import { getTasks } from "@/features/tarefas/queries";
import { quadrants } from "@/features/tarefas/quadrants";
import { TaskItem } from "@/features/tarefas/components/task-item";

export const metadata: Metadata = { title: "Tarefas" };
type Params = {
  q?: string;
  status?: string;
  quadrante?: string;
  prazo?: string;
  ordem?: string;
};

export default async function TarefasPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const params = await searchParams;
  const status = ["pendentes", "concluidas", "todas"].includes(
    params.status ?? "",
  )
    ? params.status
    : "pendentes";
  const quadrant =
    quadrants.find((item) => item.key === params.quadrante)?.key ??
    (params.quadrante === "inbox" ? "inbox" : undefined);
  const due = ["hoje", "atrasadas", "semana", "sem-prazo"].includes(
    params.prazo ?? "",
  )
    ? params.prazo
    : undefined;
  const order = ["prazo", "criacao", "titulo"].includes(params.ordem ?? "")
    ? params.ordem
    : "prazo";
  const { tasks, timezone } = await getTasks({
    status:
      status === "pendentes"
        ? "pending"
        : status === "concluidas"
          ? "done"
          : "all",
    quadrant,
    search: params.q?.trim().slice(0, 200),
    due:
      due === "hoje"
        ? "today"
        : due === "atrasadas"
          ? "overdue"
          : due === "semana"
            ? "week"
            : due === "sem-prazo"
              ? "none"
              : undefined,
    order:
      order === "criacao"
        ? "created"
        : order === "titulo"
          ? "title"
          : "deadline",
  });
  const filtered = Boolean(
    params.q || quadrant || due || status !== "pendentes" || order !== "prazo",
  );

  return (
    <>
      <h1>Tarefas</h1>
      <p>
        <Link className="button-link" href="/tarefas/nova">
          Nova tarefa
        </Link>
      </p>
      <form method="get" action="/tarefas" className="task-filters">
        <label htmlFor="q">Buscar por título</label>
        <input id="q" name="q" defaultValue={params.q ?? ""} maxLength={200} />
        <label htmlFor="status">Estado</label>
        <select id="status" name="status" defaultValue={status}>
          <option value="pendentes">Pendentes</option>
          <option value="concluidas">Concluídas</option>
          <option value="todas">Todas</option>
        </select>
        <label htmlFor="quadrante">Quadrante</label>
        <select id="quadrante" name="quadrante" defaultValue={quadrant ?? ""}>
          <option value="">Todos</option>
          <option value="inbox">Caixa de entrada</option>
          {quadrants.map((item) => (
            <option key={item.key} value={item.key}>
              {item.name}
            </option>
          ))}
        </select>
        <label htmlFor="prazo">Prazo</label>
        <select id="prazo" name="prazo" defaultValue={due ?? ""}>
          <option value="">Todos</option>
          <option value="hoje">Hoje</option>
          <option value="atrasadas">Atrasadas</option>
          <option value="semana">Próximos 7 dias</option>
          <option value="sem-prazo">Sem prazo</option>
        </select>
        <label htmlFor="ordem">Ordenar</label>
        <select id="ordem" name="ordem" defaultValue={order}>
          <option value="prazo">Prazo</option>
          <option value="criacao">Criação</option>
          <option value="titulo">Título</option>
        </select>
        <button type="submit">Aplicar filtros</button>
      </form>
      {filtered && (
        <p>
          Filtros ativos:{" "}
          {[
            params.q && `título: ${params.q}`,
            status !== "pendentes" && `estado: ${status}`,
            quadrant && `quadrante: ${quadrant}`,
            due && `prazo: ${due}`,
            order !== "prazo" && `ordem: ${order}`,
          ]
            .filter(Boolean)
            .join(" · ")}{" "}
          <Link href="/tarefas">Limpar filtros</Link>
        </p>
      )}
      {tasks.length ? (
        <ul className="task-list">
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              timezone={timezone}
              returnTo="/tarefas"
            />
          ))}
        </ul>
      ) : (
        <p>
          {filtered
            ? "Nenhuma tarefa corresponde a esses filtros."
            : "Você ainda não tem tarefas."}
        </p>
      )}
    </>
  );
}
