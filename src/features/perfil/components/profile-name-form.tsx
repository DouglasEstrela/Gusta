"use client";

import { useActionState } from "react";
import { updateProfile } from "../actions";
import type { ProfileActionState } from "../actions";

const initialState: ProfileActionState = { ok: false };

export function ProfileNameForm({
  displayName,
  timezone,
}: {
  displayName: string;
  timezone: string;
}) {
  const [state, action, pending] = useActionState(updateProfile, initialState);
  const nameError = state.fieldErrors?.displayName?.[0];
  return (
    <form action={action} className="profile-form">
      <label htmlFor="profile-name">Nome</label>
      <input
        id="profile-name"
        name="displayName"
        defaultValue={displayName}
        maxLength={80}
        required
        aria-invalid={Boolean(nameError)}
        aria-describedby={nameError ? "profile-name-error" : undefined}
      />
      {nameError && (
        <p id="profile-name-error" role="alert">
          {nameError}
        </p>
      )}
      <input type="hidden" name="timezone" value={timezone} />
      <button type="submit" disabled={pending}>
        Salvar nome
      </button>
      <p aria-live="polite">
        {state.formError ?? (state.ok ? "Nome atualizado." : "")}
      </p>
    </form>
  );
}
