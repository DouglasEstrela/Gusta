"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  deleteTask,
  moveTask,
  setTaskDone,
  type TaskActionState,
} from "@/features/tarefas/actions";
import { deadlineLabel, isOverdue } from "@/features/tarefas/dates";
import { quadrantName, quadrants } from "@/features/tarefas/quadrants";
import type { Task } from "@/features/tarefas/queries";

const initialState: TaskActionState = { ok: false };

export function TaskItem({
  task,
  timezone,
  returnTo = "/tarefas",
  showQuadrant = false,
}: {
  task: Task;
  timezone: string;
  returnTo?: string;
  showQuadrant?: boolean;
}) {
  const [doneState, doneAction, donePending] = useActionState(
    setTaskDone,
    initialState,
  );
  const [moveState, moveAction, movePending] = useActionState(
    moveTask,
    initialState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteTask,
    initialState,
  );
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [quadrant, setQuadrant] = useState(task.quadrant ?? "");
  const dueLabel = deadlineLabel(task, timezone);
  const overdue = task.status === "pending" && isOverdue(task, timezone);

  return (
    <li className="task-item">
      <form action={doneAction} className="task-check-form">
        <input type="hidden" name="id" value={task.id} />
        <input
          type="hidden"
          name="status"
          value={task.status === "done" ? "pending" : "done"}
        />
        <label className="task-check-label">
          <input
            type="checkbox"
            checked={task.status === "done"}
            aria-label={`${task.status === "done" ? "Reabrir" : "Concluir"} ${task.title}`}
            disabled={donePending}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          />
          {task.status === "done" ? "Concluída" : "Concluir"}
        </label>
      </form>
      <div className="task-item-content">
        <p
          className={
            task.status === "done" ? "task-title task-title-done" : "task-title"
          }
        >
          {task.title}
        </p>
        {dueLabel && (
          <p
            className={overdue ? "task-deadline task-overdue" : "task-deadline"}
          >
            {overdue && <strong>Atrasada · </strong>}
            {dueLabel}
          </p>
        )}
        {showQuadrant && <p>{quadrantName(task.quadrant)}</p>}
        {task.notes && <p>{task.notes}</p>}
        <div className="task-item-links">
          <Link
            href={`/tarefas/${task.id}/editar?origem=${encodeURIComponent(returnTo)}`}
          >
            Editar
          </Link>
          {!confirmingDelete ? (
            <button type="button" onClick={() => setConfirmingDelete(true)}>
              Excluir
            </button>
          ) : (
            <>
              <form action={deleteAction}>
                <input type="hidden" name="id" value={task.id} />
                <button type="submit" disabled={deletePending}>
                  {deletePending
                    ? "Excluindo…"
                    : `Confirmar exclusão de '${task.title}'`}
                </button>
              </form>
              <button type="button" onClick={() => setConfirmingDelete(false)}>
                Cancelar
              </button>
            </>
          )}
        </div>
        <form action={moveAction} className="task-move-form">
          <input type="hidden" name="id" value={task.id} />
          <label htmlFor={`move-${task.id}`}>Mover para</label>
          <select
            id={`move-${task.id}`}
            name="quadrant"
            value={quadrant}
            onChange={(event) => setQuadrant(event.target.value)}
          >
            <option value="">Caixa de entrada</option>
            {quadrants.map((item) => (
              <option key={item.key} value={item.key}>
                {item.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={movePending || quadrant === (task.quadrant ?? "")}
          >
            {movePending ? "Movendo…" : "Mover"}
          </button>
        </form>
        <p aria-live="polite" className="task-action-message">
          {doneState.formError ?? moveState.formError ?? deleteState.formError}
        </p>
      </div>
    </li>
  );
}
