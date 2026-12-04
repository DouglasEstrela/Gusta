"use client";

import Link from "next/link";
import { useActionState } from "react";
import { setTaskDone } from "@/features/tarefas/actions";
import type { AgendaTaskItem } from "@/features/agenda/queries";

export function AgendaTaskItemView({
  item,
  compact = false,
}: {
  item: AgendaTaskItem;
  compact?: boolean;
}) {
  const [state, action, pending] = useActionState(setTaskDone, { ok: false });
  return (
    <li className="agenda-item agenda-task-item">
      <form action={action} className="agenda-task-check">
        <input type="hidden" name="id" value={item.id} />
        <input
          type="hidden"
          name="status"
          value={item.status === "done" ? "pending" : "done"}
        />
        <label>
          <input
            type="checkbox"
            checked={item.status === "done"}
            aria-label={`${item.status === "done" ? "Reabrir" : "Concluir"} tarefa ${item.title}`}
            disabled={pending}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          />
          <span>Tarefa</span>
        </label>
      </form>
      {!compact && item.due_time && (
        <time dateTime={item.starts_at}>{item.due_time.slice(0, 5)}</time>
      )}
      <Link
        href={`/tarefas/${item.id}/editar?origem=${encodeURIComponent("/agenda")}`}
        className="agenda-item-title"
      >
        {item.title}
      </Link>
      {item.overdue && <strong className="agenda-overdue">Atrasada</strong>}
      <p aria-live="polite" className="visually-hidden">
        {state.formError ?? (state.ok ? "Tarefa concluída." : "")}
      </p>
    </li>
  );
}
