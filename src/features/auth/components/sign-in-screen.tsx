"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { AuthForm, type AuthAction, type AuthField } from "./auth-form";

type AuthMode = "sign-in" | "sign-up";

type Props = {
  signInAction: AuthAction;
  signUpAction: AuthAction;
  next: string;
  initialMode: AuthMode;
  error?: string;
};

const signInFields: AuthField[] = [
  {
    name: "email",
    label: "E-mail",
    type: "email",
    autoComplete: "email",
    placeholder: "voce@email.com",
  },
  {
    name: "password",
    label: "Senha",
    type: "password",
    autoComplete: "current-password",
    placeholder: "Sua senha",
  },
];

const signUpFields: AuthField[] = [
  {
    name: "displayName",
    label: "Como podemos chamar você?",
    type: "text",
    autoComplete: "name",
    placeholder: "Seu nome",
  },
  {
    name: "email",
    label: "E-mail",
    type: "email",
    autoComplete: "email",
    placeholder: "voce@email.com",
  },
  {
    name: "password",
    label: "Senha",
    type: "password",
    autoComplete: "new-password",
    placeholder: "Crie uma senha",
  },
  {
    name: "confirmPassword",
    label: "Confirme sua senha",
    type: "password",
    autoComplete: "new-password",
    placeholder: "Digite a senha novamente",
  },
];

export function SignInScreen({
  signInAction,
  signUpAction,
  next,
  initialMode,
  error,
}: Props) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [waveId, setWaveId] = useState(0);
  const [waveOrigin, setWaveOrigin] = useState({ x: "50%", y: "10%" });
  const cardRef = useRef<HTMLElement>(null);
  const waveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (waveTimer.current) clearTimeout(waveTimer.current);
    },
    [],
  );

  function changeMode(nextMode: AuthMode, source?: HTMLElement) {
    if (nextMode === mode) return;

    const card = cardRef.current?.getBoundingClientRect();
    const tab = source?.getBoundingClientRect();
    if (card && tab) {
      setWaveOrigin({
        x: `${((tab.left + tab.width / 2 - card.left) / card.width) * 100}%`,
        y: `${((tab.top + tab.height / 2 - card.top) / card.height) * 100}%`,
      });
    }

    setMode(nextMode);
    setWaveId((current) => current + 1);
    if (waveTimer.current) clearTimeout(waveTimer.current);
    waveTimer.current = setTimeout(() => setWaveId(0), 850);
  }

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    let nextMode: AuthMode | undefined;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      nextMode = mode === "sign-in" ? "sign-up" : "sign-in";
    } else if (event.key === "Home") {
      nextMode = "sign-in";
    } else if (event.key === "End") {
      nextMode = "sign-up";
    }

    if (nextMode) {
      event.preventDefault();
      changeMode(nextMode, event.currentTarget);
      document.getElementById(`auth-tab-${nextMode}`)?.focus();
    }
  }

  const waveStyle = {
    "--wave-x": waveOrigin.x,
    "--wave-y": waveOrigin.y,
  } as CSSProperties;
  const signingUp = mode === "sign-up";

  return (
    <div className="sign-in-page">
      <section
        aria-labelledby="sign-in-title"
        className="sign-in-card"
        ref={cardRef}
      >
        {waveId ? (
          <span
            aria-hidden="true"
            className="auth-water-wave"
            key={waveId}
            style={waveStyle}
          />
        ) : null}
        <div className="sign-in-content">
          <div aria-label="Acesso à conta" className="auth-tabs" role="tablist">
            <button
              aria-controls="auth-form-panel"
              aria-selected={!signingUp}
              className={!signingUp ? "is-active" : undefined}
              id="auth-tab-sign-in"
              onClick={(event) => changeMode("sign-in", event.currentTarget)}
              onKeyDown={onTabKeyDown}
              role="tab"
              tabIndex={!signingUp ? 0 : -1}
              type="button"
            >
              Entrar
            </button>
            <button
              aria-controls="auth-form-panel"
              aria-selected={signingUp}
              className={signingUp ? "is-active" : undefined}
              id="auth-tab-sign-up"
              onClick={(event) => changeMode("sign-up", event.currentTarget)}
              onKeyDown={onTabKeyDown}
              role="tab"
              tabIndex={signingUp ? 0 : -1}
              type="button"
            >
              Criar conta
            </button>
          </div>

          <div
            aria-labelledby={
              signingUp ? "auth-tab-sign-up" : "auth-tab-sign-in"
            }
            className="sign-in-panel"
            id="auth-form-panel"
            role="tabpanel"
          >
            <h1 id="sign-in-title">
              {signingUp
                ? "Um começo no seu ritmo."
                : "Que bom ter você de volta"}
            </h1>
            <p className="sign-in-description">
              {signingUp
                ? "Reúna seus planos, hábitos e tarefas em um só lugar."
                : "Entre para reencontrar seus planos e organizar o que vem a seguir."}
            </p>
            {error === "link-invalido" && !signingUp ? (
              <p className="sign-in-error" role="alert">
                Este link expirou ou não é válido. Solicite outro.
              </p>
            ) : null}
            <AuthForm
              action={signingUp ? signUpAction : signInAction}
              afterSubmit={
                !signingUp ? (
                  <Link className="auth-forgot-link" href="/esqueci-senha">
                    Esqueci minha senha
                  </Link>
                ) : undefined
              }
              fields={signingUp ? signUpFields : signInFields}
              key={mode}
              next={next}
              pendingLabel={signingUp ? "Criando sua conta…" : "Entrando…"}
              submitLabel={signingUp ? "Criar conta" : "Entrar"}
              successMessage={
                signingUp
                  ? "Pronto. Confira seu e-mail para confirmar o cadastro."
                  : ""
              }
            />
          </div>
        </div>
      </section>
    </div>
  );
}
