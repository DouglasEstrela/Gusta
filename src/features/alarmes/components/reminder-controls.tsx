"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  deleteReminder,
  setReminderActive,
  type ReminderActionState,
} from "../actions";

const initialState: ReminderActionState = { ok: false };
export function ReminderControls({
  id,
  title,
  active,
}: {
  id: string;
  title: string;
  active: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    setReminderActive,
    initialState,
  );
  const [deleteState, deleteAction, deleting] = useActionState(
    deleteReminder,
    initialState,
  );
  return (
    <div className="reminder-controls">
      <form action={formAction}>
        <input name="id" type="hidden" value={id} />
        <input name="active" type="hidden" value={active ? "false" : "true"} />
        <button disabled={pending} type="submit">
          {pending ? "Atualizando..." : active ? "Pausar" : "Reativar"}
        </button>
      </form>
      <Link href={`/alarmes/${id}/editar`}>Editar</Link>
      <details>
        <summary>Excluir “{title}”</summary>
        <form action={deleteAction} className="form-stack">
          <input name="id" type="hidden" value={id} />
          <label htmlFor={`delete-${id}`}>
            Digite o nome do lembrete para confirmar: {title}
          </label>
          <input
            autoComplete="off"
            id={`delete-${id}`}
            name="confirmation"
            required
          />
          <p aria-live="polite" className="form-error">
            {deleteState.formError}
          </p>
          <button disabled={deleting} type="submit">
            {deleting ? "Excluindo..." : "Confirmar exclusão"}
          </button>
        </form>
      </details>
      <span aria-live="polite" className="form-error">
        {state.formError}
      </span>
    </div>
  );
}
