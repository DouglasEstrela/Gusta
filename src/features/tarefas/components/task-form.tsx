"use client";

import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  createTask,
  updateTask,
  type TaskActionState,
} from "@/features/tarefas/actions";
import { quadrants } from "@/features/tarefas/quadrants";
import type { Task } from "@/features/tarefas/queries";

const initialState: TaskActionState = { ok: false };

export function TaskForm({
  task,
  returnTo,
}: {
  task?: Task;
  returnTo: string;
}) {
  const router = useRouter();
  const action = task ? updateTask : createTask;
  const [state, formAction, pending] = useActionState(action, initialState);

  useEffect(() => {
    if (state.ok) {
      router.push(returnTo);
      router.refresh();
    }
  }, [returnTo, router, state.ok]);

  const error = (field: string) => state.fieldErrors?.[field]?.[0];

  return (
    <form action={formAction} className="task-form">
      {task && <input type="hidden" name="id" value={task.id} />}
      <input type="hidden" name="returnTo" value={returnTo} />
      <label htmlFor="title">Título</label>
      <input
        id="title"
        name="title"
        required
        maxLength={200}
        defaultValue={task?.title}
        aria-invalid={Boolean(error("title"))}
        aria-describedby={error("title") ? "title-error" : undefined}
      />
      {error("title") && (
        <p id="title-error" className="field-error">
          {error("title")}
        </p>
      )}

      <label htmlFor="notes">Notas</label>
      <textarea
        id="notes"
        name="notes"
        maxLength={2000}
        rows={5}
        defaultValue={task?.notes ?? ""}
        aria-invalid={Boolean(error("notes"))}
        aria-describedby={error("notes") ? "notes-error" : undefined}
      />
      {error("notes") && (
        <p id="notes-error" className="field-error">
          {error("notes")}
        </p>
      )}

      <label htmlFor="quadrant">Quadrante</label>
      <select id="quadrant" name="quadrant" defaultValue={task?.quadrant ?? ""}>
        <option value="">Caixa de entrada</option>
        {quadrants.map((quadrant) => (
          <option key={quadrant.key} value={quadrant.key}>
            {quadrant.name}
          </option>
        ))}
      </select>

      <label htmlFor="dueDate">Data</label>
      <input
        id="dueDate"
        name="dueDate"
        type="date"
        defaultValue={task?.due_date ?? ""}
        aria-invalid={Boolean(error("dueDate"))}
        aria-describedby={error("dueDate") ? "date-error" : undefined}
      />
      {error("dueDate") && (
        <p id="date-error" className="field-error">
          {error("dueDate")}
        </p>
      )}

      <label htmlFor="dueTime">Horário</label>
      <input
        id="dueTime"
        name="dueTime"
        type="time"
        defaultValue={task?.due_time?.slice(0, 5) ?? ""}
        aria-invalid={Boolean(error("dueTime"))}
        aria-describedby={error("dueTime") ? "time-error" : undefined}
      />
      {error("dueTime") && (
        <p id="time-error" className="field-error">
          {error("dueTime")}
        </p>
      )}

      <p className="task-action-message" aria-live="polite">
        {state.formError}
      </p>
      <button type="submit" disabled={pending}>
        {pending ? "Salvando…" : "Salvar tarefa"}
      </button>
      <a href={returnTo}>Cancelar</a>
    </form>
  );
}

export function QuickTaskForm({
  quadrant = "",
  placeholder = "O que você precisa fazer?",
}: {
  quadrant?: string;
  placeholder?: string;
}) {
  const [state, formAction, pending] = useActionState(createTask, initialState);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);
  return (
    <form ref={formRef} action={formAction} className="quick-task-form">
      <label
        className="visually-hidden"
        htmlFor={`quick-${quadrant || "inbox"}`}
      >
        Adicionar tarefa
      </label>
      <input
        id={`quick-${quadrant || "inbox"}`}
        name="title"
        required
        maxLength={200}
        placeholder={placeholder}
        aria-invalid={Boolean(state.fieldErrors?.title)}
      />
      <input type="hidden" name="quadrant" value={quadrant} />
      {quadrant && (
        <label className="quick-date-label">
          Data (opcional)
          <input type="date" name="dueDate" />
        </label>
      )}
      <button type="submit" disabled={pending}>
        {pending ? "Adicionando…" : "Adicionar"}
      </button>
      <p aria-live="polite" className="task-action-message">
        {state.ok
          ? "Tarefa adicionada."
          : (state.formError ?? state.fieldErrors?.title?.[0])}
      </p>
    </form>
  );
}
