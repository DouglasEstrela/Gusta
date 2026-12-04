"use client";

import { useActionState, useState } from "react";
import { changePassword, updateProfile } from "../actions";
import type { ProfileActionState } from "../actions";

const initialState: ProfileActionState = { ok: false };

export function TimezoneForm({
  displayName,
  timezone,
  timezones,
}: {
  displayName: string;
  timezone: string;
  timezones: string[];
}) {
  const [state, action, pending] = useActionState(updateProfile, initialState);
  return (
    <form action={action} className="profile-form">
      <label htmlFor="profile-timezone">Fuso horário</label>
      <select id="profile-timezone" name="timezone" defaultValue={timezone}>
        {timezones.map((value) => (
          <option key={value} value={value}>
            {value}
          </option>
        ))}
      </select>
      <input type="hidden" name="displayName" value={displayName} />
      {state.fieldErrors?.timezone?.[0] && (
        <p role="alert">{state.fieldErrors.timezone[0]}</p>
      )}
      <button type="submit" disabled={pending}>
        Salvar
      </button>
      <p aria-live="polite">
        {state.formError ?? (state.ok ? "Fuso horário atualizado." : "")}
      </p>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initialState);
  const [visible, setVisible] = useState(false);
  const type = visible ? "text" : "password";
  return (
    <form action={action} className="profile-form">
      <label htmlFor="new-password">Nova senha</label>
      <input
        id="new-password"
        name="password"
        type={type}
        autoComplete="new-password"
        minLength={8}
        required
      />
      <label htmlFor="confirm-password">Confirme a nova senha</label>
      <input
        id="confirm-password"
        name="confirmPassword"
        type={type}
        autoComplete="new-password"
        minLength={8}
        required
      />
      <button
        type="button"
        aria-pressed={visible}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? "Ocultar senhas" : "Mostrar senhas"}
      </button>
      {state.fieldErrors?.password?.[0] && (
        <p role="alert">{state.fieldErrors.password[0]}</p>
      )}
      {state.fieldErrors?.confirmPassword?.[0] && (
        <p role="alert">{state.fieldErrors.confirmPassword[0]}</p>
      )}
      {state.formError && <p role="alert">{state.formError}</p>}
      <button type="submit" disabled={pending}>
        {pending ? "Salvando…" : "Alterar senha"}
      </button>
      <p aria-live="polite">{state.ok ? "Senha alterada." : ""}</p>
    </form>
  );
}
