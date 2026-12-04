"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { ReminderActionState } from "../actions";
import { createReminder, updateReminder } from "../actions";

type Initial = {
  id?: string;
  title?: string;
  date?: string;
  time?: string;
  repeat?: string;
};
const initialState: ReminderActionState = { ok: false };

export function ReminderForm({ initial }: { initial?: Initial }) {
  const action = initial?.id ? updateReminder : createReminder;
  const [state, formAction, pending] = useActionState(action, initialState);
  const fieldError = (key: string) => state.fieldErrors?.[key]?.[0];
  return (
    <form action={formAction} className="form-stack">
      {initial?.id && <input name="id" type="hidden" value={initial.id} />}
      <label htmlFor="reminder-title">Título</label>
      <input
        aria-describedby={
          fieldError("title") ? "reminder-title-error" : undefined
        }
        aria-invalid={Boolean(fieldError("title"))}
        autoComplete="off"
        defaultValue={initial?.title}
        id="reminder-title"
        maxLength={200}
        name="title"
        required
      />
      {fieldError("title") && (
        <p className="field-error" id="reminder-title-error">
          {fieldError("title")}
        </p>
      )}
      <label htmlFor="reminder-date">Data do primeiro disparo</label>
      <input
        aria-invalid={Boolean(fieldError("date"))}
        id="reminder-date"
        name="date"
        type="date"
        defaultValue={initial?.date}
        required
      />
      {fieldError("date") && (
        <p className="field-error">{fieldError("date")}</p>
      )}
      <label htmlFor="reminder-time">Horário</label>
      <input
        aria-invalid={Boolean(fieldError("time"))}
        id="reminder-time"
        name="time"
        type="time"
        defaultValue={initial?.time}
        required
      />
      {fieldError("time") && (
        <p className="field-error">{fieldError("time")}</p>
      )}
      <fieldset>
        <legend>Repetição</legend>
        {[
          ["none", "Não repete"],
          ["daily", "Todos os dias"],
          ["weekly", "Toda semana"],
        ].map(([value, label]) => (
          <label key={value}>
            <input
              defaultChecked={(initial?.repeat ?? "none") === value}
              name="repeat"
              type="radio"
              value={value}
            />{" "}
            {label}
          </label>
        ))}
      </fieldset>
      <p aria-live="polite" className="form-error">
        {state.formError}
        {state.ok ? "Lembrete salvo." : ""}
      </p>
      <div className="form-actions">
        <button disabled={pending} type="submit">
          {pending ? "Salvando..." : "Salvar lembrete"}
        </button>
        <Link href="/alarmes">Cancelar</Link>
      </div>
    </form>
  );
}
