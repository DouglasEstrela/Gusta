"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createGoal,
  updateGoal,
  type GoalActionState,
} from "@/features/metas/actions";
import { horizons } from "@/features/metas/horizons";
import type { Goal } from "@/features/metas/queries";

const initialState: GoalActionState = { ok: false };

export function GoalForm({
  goal,
  redirectTo,
}: {
  goal?: Goal;
  redirectTo: string;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(
    goal ? updateGoal : createGoal,
    initialState,
  );
  const fieldError = (field: string) => state.fieldErrors?.[field]?.[0];

  useEffect(() => {
    if (state.ok) {
      router.push(redirectTo);
      router.refresh();
    }
  }, [redirectTo, router, state]);

  return (
    <form action={formAction} className="task-form">
      {goal && <input type="hidden" name="id" value={goal.id} />}
      <label htmlFor="goal-title">Título</label>
      <input
        id="goal-title"
        name="title"
        required
        maxLength={200}
        defaultValue={goal?.title}
        aria-invalid={Boolean(fieldError("title"))}
        aria-describedby={fieldError("title") ? "goal-title-error" : undefined}
      />
      {fieldError("title") && (
        <p id="goal-title-error" className="field-error">
          {fieldError("title")}
        </p>
      )}

      <label htmlFor="goal-description">Descrição (opcional)</label>
      <textarea
        id="goal-description"
        name="description"
        maxLength={2000}
        rows={4}
        defaultValue={goal?.description ?? ""}
        aria-invalid={Boolean(fieldError("description"))}
      />
      {fieldError("description") && (
        <p className="field-error">{fieldError("description")}</p>
      )}

      <label htmlFor="goal-horizon">Horizonte</label>
      <select
        id="goal-horizon"
        name="horizon"
        required
        defaultValue={goal?.horizon ?? "curto"}
        aria-invalid={Boolean(fieldError("horizon"))}
      >
        {horizons.map((horizon) => (
          <option key={horizon.key} value={horizon.key}>
            {horizon.name} · {horizon.hint}
          </option>
        ))}
      </select>
      {fieldError("horizon") && (
        <p className="field-error">{fieldError("horizon")}</p>
      )}

      <label htmlFor="goal-target-date">Data-alvo (opcional)</label>
      <input
        id="goal-target-date"
        name="targetDate"
        type="date"
        defaultValue={goal?.target_date ?? ""}
        aria-invalid={Boolean(fieldError("targetDate"))}
      />
      {fieldError("targetDate") && (
        <p className="field-error">{fieldError("targetDate")}</p>
      )}

      <p className="task-action-message" aria-live="polite">
        {state.formError}
      </p>
      <div className="home-actions">
        <button type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Salvar meta"}
        </button>
        <Link href={goal ? `/metas/${goal.id}` : "/metas"}>Cancelar</Link>
      </div>
    </form>
  );
}
