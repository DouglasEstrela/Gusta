"use client";

import { useActionState, useState } from "react";
import type { ReactNode } from "react";
import type { AuthActionState } from "@/features/auth/types";

export type AuthAction = (
  state: AuthActionState,
  formData: FormData,
) => Promise<AuthActionState>;

export type AuthField = {
  name: string;
  label: string;
  type: "email" | "password" | "text";
  autoComplete: string;
  placeholder?: string;
};

type AuthFormProps = {
  action: AuthAction;
  fields: AuthField[];
  successMessage: string;
  submitLabel: string;
  pendingLabel: string;
  next?: string;
  afterSubmit?: ReactNode;
  showRememberMe?: boolean;
};

export function AuthForm({
  action,
  fields,
  successMessage,
  submitLabel,
  pendingLabel,
  next,
  afterSubmit,
  showRememberMe = false,
}: AuthFormProps) {
  const [state, formAction, pending] = useActionState(action, { ok: false });
  const [visiblePasswords, setVisiblePasswords] = useState<string[]>([]);

  function togglePassword(name: string) {
    setVisiblePasswords((current) =>
      current.includes(name)
        ? current.filter((field) => field !== name)
        : [...current, name],
    );
  }

  return (
    <form action={formAction}>
      {next ? <input type="hidden" name="proximo" value={next} /> : null}

      {fields.map((field) => {
        const error = state.fieldErrors?.[field.name]?.[0];
        const visible = visiblePasswords.includes(field.name);
        const errorId = `${field.name}-error`;

        return (
          <div key={field.name}>
            <label htmlFor={field.name}>{field.label}</label>
            <div>
              <input
                autoComplete={field.autoComplete}
                aria-describedby={error ? errorId : undefined}
                aria-invalid={Boolean(error)}
                id={field.name}
                name={field.name}
                placeholder={field.placeholder}
                required
                type={
                  field.type === "password" && visible ? "text" : field.type
                }
              />
              {field.type === "password" ? (
                <button
                  aria-label={
                    visible
                      ? `Ocultar ${field.label.toLowerCase()}`
                      : `Mostrar ${field.label.toLowerCase()}`
                  }
                  onClick={() => togglePassword(field.name)}
                  type="button"
                >
                  {visible ? "Ocultar" : "Mostrar"}
                </button>
              ) : null}
            </div>
            {error ? <p id={errorId}>{error}</p> : null}
          </div>
        );
      })}

      {showRememberMe ? (
        <label className="auth-remember">
          <input name="rememberMe" type="checkbox" />
          <span>Manter conectado</span>
        </label>
      ) : null}

      <div aria-atomic="true" aria-live="polite">
        {state.formError ? <p role="alert">{state.formError}</p> : null}
        {state.ok ? <p role="status">{successMessage}</p> : null}
      </div>

      <button disabled={pending} type="submit">
        {pending ? pendingLabel : submitLabel}
      </button>

      {afterSubmit}
    </form>
  );
}
