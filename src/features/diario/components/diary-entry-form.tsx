"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { DiaryEntry } from "@/features/diario/queries";
import { diaryMoods } from "@/features/diario/moods";
import {
  deleteEntry,
  saveEntry,
  type DiaryActionState,
} from "@/features/diario/actions";

const initialState: DiaryActionState = { ok: false };

export function DiaryEntryForm({
  day,
  entry,
}: {
  day: string;
  entry: DiaryEntry | null;
}) {
  const router = useRouter();
  const [content, setContent] = useState(entry?.content ?? "");
  const [state, saveAction, saving] = useActionState(saveEntry, initialState);
  const [deleteState, deleteAction, deleting] = useActionState(
    deleteEntry,
    initialState,
  );
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [router, state]);
  useEffect(() => {
    if (deleteState.ok) {
      router.push("/diario");
      router.refresh();
    }
  }, [deleteState, router]);

  return (
    <section className="diary-editor" aria-labelledby="diary-entry-title">
      <h2 id="diary-entry-title">Sua entrada</h2>
      <form action={saveAction} className="task-form diary-form">
        <input type="hidden" name="day" value={day} />
        <label htmlFor="diary-content">O que você gostaria de registrar?</label>
        <textarea
          id="diary-content"
          name="content"
          rows={16}
          required
          value={content}
          onChange={(event) => setContent(event.currentTarget.value)}
          aria-describedby="diary-character-count"
          aria-invalid={Boolean(state.fieldErrors?.content?.length)}
        />
        <p id="diary-character-count" className="diary-character-count">
          {Array.from(content).length} / 10.000 caracteres
        </p>
        {state.fieldErrors?.content?.[0] && (
          <p className="field-error">{state.fieldErrors.content[0]}</p>
        )}
        <fieldset className="diary-moods">
          <legend>Como você se sentiu? (opcional)</legend>
          <label>
            <input
              type="radio"
              name="mood"
              value=""
              defaultChecked={!entry || entry.mood === null}
            />
            Prefiro não informar
          </label>
          {diaryMoods.map((mood) => (
            <label key={mood.value}>
              <input
                type="radio"
                name="mood"
                value={mood.value}
                defaultChecked={entry?.mood === mood.value}
              />
              {mood.label}
            </label>
          ))}
        </fieldset>
        {state.fieldErrors?.mood?.[0] && (
          <p className="field-error">{state.fieldErrors.mood[0]}</p>
        )}
        <p aria-live="polite" className="task-action-message">
          {state.formError || (state.ok ? "Entrada salva." : "")}
        </p>
        <div className="home-actions">
          <button type="submit" disabled={saving}>
            {saving ? "Salvando…" : "Salvar"}
          </button>
          <Link href="/diario">Voltar ao diário</Link>
        </div>
      </form>
      {entry && (
        <div className="diary-delete">
          {!confirmingDelete ? (
            <button type="button" onClick={() => setConfirmingDelete(true)}>
              Excluir entrada
            </button>
          ) : (
            <form action={deleteAction} className="task-form">
              <input type="hidden" name="day" value={day} />
              <p>
                Esta ação exclui a entrada de <time dateTime={day}>{day}</time>.
              </p>
              <label htmlFor="diary-delete-confirmation">
                Digite a data exata para confirmar: {day}
              </label>
              <input
                id="diary-delete-confirmation"
                name="confirmation"
                autoComplete="off"
                value={confirmation}
                onChange={(event) => setConfirmation(event.currentTarget.value)}
              />
              <p aria-live="polite" className="task-action-message">
                {deleteState.formError}
              </p>
              <div className="home-actions">
                <button
                  type="submit"
                  disabled={deleting || confirmation !== day}
                >
                  {deleting ? "Excluindo…" : "Confirmar exclusão"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
