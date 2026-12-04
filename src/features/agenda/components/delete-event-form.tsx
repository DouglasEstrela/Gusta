"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteEvent, type EventActionState } from "@/features/agenda/actions";

export function DeleteEventForm({
  id,
  title,
  recurring,
}: {
  id: string;
  title: string;
  recurring: boolean;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(deleteEvent, {
    ok: false,
  } satisfies EventActionState);
  const [confirming, setConfirming] = useState(false);
  const [typedTitle, setTypedTitle] = useState("");

  useEffect(() => {
    if (state.ok) {
      router.push("/agenda");
      router.refresh();
    }
  }, [router, state.ok]);

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)}>
        Excluir compromisso
      </button>
    );
  }

  return (
    <form action={formAction} className="agenda-delete-form">
      <input type="hidden" name="id" value={id} />
      {recurring && (
        <p>
          Este compromisso faz parte de uma série. A série inteira será
          excluída.
        </p>
      )}
      <label htmlFor="delete-event-confirmation">
        Digite o nome do compromisso para confirmar: {title}
      </label>
      <input
        id="delete-event-confirmation"
        name="confirmation"
        value={typedTitle}
        onChange={(event) => setTypedTitle(event.target.value)}
        autoComplete="off"
      />
      <p className="task-action-message" aria-live="polite">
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
