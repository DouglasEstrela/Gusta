"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addMilestone,
  deleteMilestone,
  toggleMilestone,
  type GoalActionState,
} from "@/features/metas/actions";
import type { GoalMilestone } from "@/features/metas/queries";

const initialState: GoalActionState = { ok: false };

function AddMilestoneForm({ goalId }: { goalId: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(addMilestone, initialState);
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [router, state]);
  return (
    <form action={action} className="quick-task-form">
      <input type="hidden" name="id" value={goalId} />
      <label className="visually-hidden" htmlFor="milestone-title">
        Adicionar marco
      </label>
      <input
        id="milestone-title"
        name="title"
        required
        maxLength={200}
        placeholder="Adicionar marco"
      />
      <button type="submit" disabled={pending}>
        {pending ? "Adicionando…" : "Adicionar"}
      </button>
      <p className="task-action-message" aria-live="polite">
        {state.formError || (state.ok ? "Marco adicionado." : "")}
      </p>
    </form>
  );
}

function MilestoneItem({
  goalId,
  milestone,
}: {
  goalId: string;
  milestone: GoalMilestone;
}) {
  const router = useRouter();
  const [toggleState, toggleAction, togglePending] = useActionState(
    toggleMilestone,
    initialState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteMilestone,
    initialState,
  );
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (toggleState.ok || deleteState.ok) router.refresh();
  }, [deleteState, router, toggleState]);
  return (
    <li className="task-item">
      <form action={toggleAction}>
        <input type="hidden" name="goalId" value={goalId} />
        <input type="hidden" name="id" value={milestone.id} />
        <label className="task-check-label">
          <input
            type="checkbox"
            checked={milestone.done}
            disabled={togglePending}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
            aria-label={`${milestone.done ? "Reabrir" : "Concluir"} marco: ${milestone.title}`}
          />
          <span className={milestone.done ? "task-title-done" : undefined}>
            {milestone.title}
          </span>
        </label>
      </form>
      {confirming ? (
        <form action={deleteAction}>
          <input type="hidden" name="goalId" value={goalId} />
          <input type="hidden" name="id" value={milestone.id} />
          <button type="submit" disabled={deletePending}>
            {deletePending ? "Excluindo…" : "Confirmar exclusão"}
          </button>
          <button type="button" onClick={() => setConfirming(false)}>
            Cancelar
          </button>
        </form>
      ) : (
        <button type="button" onClick={() => setConfirming(true)}>
          Excluir
        </button>
      )}
      <p className="task-action-message" aria-live="polite">
        {toggleState.formError ||
          deleteState.formError ||
          (toggleState.ok
            ? "Marco atualizado."
            : deleteState.ok
              ? "Marco excluído."
              : "")}
      </p>
    </li>
  );
}

export function Milestones({
  goalId,
  milestones,
}: {
  goalId: string;
  milestones: GoalMilestone[];
}) {
  return (
    <section aria-labelledby="milestones-title">
      <h2 id="milestones-title">Marcos</h2>
      {milestones.length ? (
        <ul className="task-list">
          {milestones.map((milestone) => (
            <MilestoneItem
              key={milestone.id}
              goalId={goalId}
              milestone={milestone}
            />
          ))}
        </ul>
      ) : (
        <p>Nenhum marco adicionado.</p>
      )}
      <AddMilestoneForm goalId={goalId} />
    </section>
  );
}
