"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  deleteGoal,
  setGoalStatus,
  type GoalActionState,
} from "@/features/metas/actions";

const initialState: GoalActionState = { ok: false };

export function GoalStatusForm({
  id,
  status,
  label,
}: {
  id: string;
  status: "active" | "done" | "archived";
  label: string;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(setGoalStatus, initialState);
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [router, state]);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" disabled={pending}>
        {pending ? "Atualizando…" : label}
      </button>
      <p aria-live="polite" className="task-action-message">
        {state.formError || (state.ok ? "Meta atualizada." : "")}
      </p>
    </form>
  );
}

export function DeleteGoalForm({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(deleteGoal, initialState);
  const [confirming, setConfirming] = useState(false);
  const [typedTitle, setTypedTitle] = useState("");
  useEffect(() => {
    if (state.ok) {
      router.push("/metas");
      router.refresh();
    }
  }, [router, state]);
  if (!confirming)
    return (
      <button type="button" onClick={() => setConfirming(true)}>
        Excluir meta
      </button>
    );
  return (
    <form action={action} className="task-form">
      <input type="hidden" name="id" value={id} />
      <p>Os marcos desta meta também serão excluídos.</p>
      <label htmlFor="goal-delete-confirmation">
        Digite o nome exato da meta para confirmar: {title}
      </label>
      <input
        id="goal-delete-confirmation"
        name="confirmation"
        autoComplete="off"
        value={typedTitle}
        onChange={(event) => setTypedTitle(event.target.value)}
      />
      <p aria-live="polite" className="task-action-message">
        {state.formError}
      </p>
      <div className="home-actions">
        <button type="submit" disabled={pending || typedTitle.trim() !== title}>
          {pending ? "Excluindo…" : "Confirmar exclusão"}
        </button>
        <button type="button" onClick={() => setConfirming(false)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export function GoalNavigation({ id }: { id: string }) {
  return <Link href={`/metas/${id}/editar`}>Editar</Link>;
}
