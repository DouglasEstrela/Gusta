"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  clearSelfcare,
  saveSelfcare,
  type SelfcareActionState,
} from "@/features/autocuidado/actions";
import {
  qualityLabels,
  type SelfcareKindOption,
} from "@/features/autocuidado/kinds";
import type { SelfcareLog } from "@/features/autocuidado/queries";

export function SelfcareForm({
  kind,
  day,
  log,
}: {
  kind: SelfcareKindOption;
  day: string;
  log?: SelfcareLog;
}) {
  const router = useRouter();
  const [state, saveAction, saving] = useActionState(saveSelfcare, {
    ok: false,
  } satisfies SelfcareActionState);
  const [clearState, clearAction, clearing] = useActionState(clearSelfcare, {
    ok: false,
  } satisfies SelfcareActionState);
  const amountError = state.fieldErrors?.amount?.[0];
  const notesError = state.fieldErrors?.notes?.[0];
  useEffect(() => {
    if (state.ok || clearState.ok) router.refresh();
  }, [clearState, router, state]);
  return (
    <section className="selfcare-kind" aria-labelledby={`${kind.key}-title`}>
      <h2 id={`${kind.key}-title`}>{kind.name}</h2>
      <p>{log ? "Registrado" : "Sem registro"}</p>
      <form action={saveAction} className="task-form selfcare-form">
        <input type="hidden" name="day" value={day} />
        <input type="hidden" name="kind" value={kind.key} />
        <label htmlFor={`${kind.key}-amount`}>
          {kind.fieldLabel} ({kind.unit})
        </label>
        <input
          id={`${kind.key}-amount`}
          name="amount"
          type="number"
          min={kind.min}
          max={kind.max}
          step={kind.step}
          required
          defaultValue={log?.amount ?? ""}
          aria-invalid={Boolean(amountError)}
          aria-describedby={
            amountError ? `${kind.key}-amount-error` : undefined
          }
        />
        {amountError && (
          <p id={`${kind.key}-amount-error`} className="field-error">
            {amountError}
          </p>
        )}
        <fieldset className="selfcare-quality">
          <legend>Qualidade (opcional)</legend>
          {qualityLabels.map((quality) => (
            <label key={quality.value}>
              <input
                type="radio"
                name="quality"
                value={quality.value}
                defaultChecked={log?.quality === quality.value}
              />
              {quality.value} · {quality.label}
            </label>
          ))}
        </fieldset>
        <label htmlFor={`${kind.key}-notes`}>Nota (opcional)</label>
        <textarea
          id={`${kind.key}-notes`}
          name="notes"
          maxLength={500}
          rows={2}
          defaultValue={log?.notes ?? ""}
          aria-invalid={Boolean(notesError)}
        />
        {notesError && <p className="field-error">{notesError}</p>}
        <p aria-live="polite" className="task-action-message">
          {state.formError || (state.ok ? "Registro salvo." : "")}
        </p>
        <button type="submit" disabled={saving}>
          {saving ? "Salvando…" : "Salvar"}
        </button>
      </form>
      <form action={clearAction}>
        <input type="hidden" name="day" value={day} />
        <input type="hidden" name="kind" value={kind.key} />
        <button type="submit" disabled={!log || clearing}>
          {clearing ? "Limpando…" : "Limpar registro"}
        </button>
        <span aria-live="polite" className="task-action-message">
          {clearState.formError || (clearState.ok ? "Registro removido." : "")}
        </span>
      </form>
    </section>
  );
}
