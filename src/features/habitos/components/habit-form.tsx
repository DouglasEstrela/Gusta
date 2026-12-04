"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createHabit,
  updateHabit,
  type HabitActionState,
} from "@/features/habitos/actions";
import type { Habit } from "@/features/habitos/queries";

const weekdays = [
  { value: 0, label: "Domingo" },
  { value: 1, label: "Segunda-feira" },
  { value: 2, label: "Terça-feira" },
  { value: 3, label: "Quarta-feira" },
  { value: 4, label: "Quinta-feira" },
  { value: 5, label: "Sexta-feira" },
  { value: 6, label: "Sábado" },
];

export function HabitForm({ habit }: { habit?: Habit }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(
    habit ? updateHabit : createHabit,
    { ok: false } satisfies HabitActionState,
  );
  const titleError = state.fieldErrors?.title?.[0];
  useEffect(() => {
    if (state.ok) {
      router.push("/habitos");
      router.refresh();
    }
  }, [router, state]);
  return (
    <form action={action} className="task-form">
      {habit && <input type="hidden" name="id" value={habit.id} />}
      <label htmlFor="habit-title">Nome do hábito</label>
      <input
        id="habit-title"
        name="title"
        required
        maxLength={100}
        defaultValue={habit?.title}
        aria-invalid={Boolean(titleError)}
        aria-describedby={titleError ? "habit-title-error" : undefined}
      />
      {titleError && (
        <p id="habit-title-error" className="field-error">
          {titleError}
        </p>
      )}
      <fieldset className="habit-weekdays">
        <legend>Dias da semana</legend>
        {weekdays.map((day) => (
          <label key={day.value} className="habit-day-label">
            <input
              type="checkbox"
              name="weekdays"
              value={day.value}
              defaultChecked={habit ? habit.weekdays.includes(day.value) : true}
            />
            {day.label}
          </label>
        ))}
        {state.fieldErrors?.weekdays?.[0] && (
          <p className="field-error">{state.fieldErrors.weekdays[0]}</p>
        )}
      </fieldset>
      <p aria-live="polite" className="task-action-message">
        {state.formError}
      </p>
      <div className="home-actions">
        <button type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Salvar hábito"}
        </button>
        <Link href="/habitos">Cancelar</Link>
      </div>
    </form>
  );
}
