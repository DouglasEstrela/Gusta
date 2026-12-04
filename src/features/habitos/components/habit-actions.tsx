"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  deleteHabit,
  setHabitCheckin,
  setHabitStatus,
  type HabitActionState,
} from "@/features/habitos/actions";

const initialState: HabitActionState = { ok: false };

export function HabitCheckin({
  habitId,
  day,
  checked,
  title,
}: {
  habitId: string;
  day: string;
  checked: boolean;
  title: string;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(
    setHabitCheckin,
    initialState,
  );
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [router, state]);
  return (
    <form action={action} className="habit-checkin-form">
      <input type="hidden" name="habitId" value={habitId} />
      <input type="hidden" name="day" value={day} />
      <input type="hidden" name="feito" value={String(!checked)} />
      <label className="habit-day-label">
        <input
          type="checkbox"
          checked={checked}
          disabled={pending}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          aria-label={`Feito: ${title}`}
        />
        <span>Feito</span>
      </label>
      <p aria-live="polite" className="task-action-message">
        {state.formError || (state.ok ? "Marcação atualizada." : "")}
      </p>
    </form>
  );
}

export function HabitStatus({
  id,
  status,
}: {
  id: string;
  status: "active" | "archived";
}) {
  const router = useRouter();
  const nextStatus = status === "active" ? "archived" : "active";
  const [state, action, pending] = useActionState(setHabitStatus, initialState);
  useEffect(() => {
    if (state.ok) router.refresh();
  }, [router, state]);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={nextStatus} />
      <button type="submit" disabled={pending}>
        {status === "active" ? "Arquivar" : "Reativar"}
      </button>
      <span aria-live="polite" className="task-action-message">
        {state.formError || (state.ok ? "Hábito atualizado." : "")}
      </span>
    </form>
  );
}

export function DeleteHabit({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(deleteHabit, initialState);
  const [confirming, setConfirming] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  useEffect(() => {
    if (state.ok) {
      router.push("/habitos");
      router.refresh();
    }
  }, [router, state]);
  if (!confirming)
    return (
      <button type="button" onClick={() => setConfirming(true)}>
        Excluir hábito
      </button>
    );
  return (
    <form action={action} className="task-form">
      <input type="hidden" name="id" value={id} />
      <p>O histórico de marcações deste hábito também será excluído.</p>
      <label htmlFor="habit-delete-confirmation">
        Digite o nome exato do hábito para confirmar: {title}
      </label>
      <input
        id="habit-delete-confirmation"
        name="confirmation"
        autoComplete="off"
        value={confirmation}
        onChange={(event) => setConfirmation(event.target.value)}
      />
      <p aria-live="polite" className="task-action-message">
        {state.formError}
      </p>
      <div className="home-actions">
        <button
          type="submit"
          disabled={pending || confirmation.trim() !== title}
        >
          {pending ? "Excluindo…" : "Confirmar exclusão"}
        </button>
        <button type="button" onClick={() => setConfirming(false)}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
