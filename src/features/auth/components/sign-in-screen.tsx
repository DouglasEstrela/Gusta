"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { KeyboardEvent } from "react";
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
  const cardRef = useRef<HTMLElement>(null);
  const cardHeightAnimation = useRef<Animation | null>(null);

  function changeMode(nextMode: AuthMode) {
    if (nextMode === mode) return;

    const card = cardRef.current;
    const startHeight = card?.getBoundingClientRect().height;
    cardHeightAnimation.current?.cancel();
    cardHeightAnimation.current = null;
    if (card && startHeight !== undefined)
      card.style.height = `${startHeight}px`;
    setMode(nextMode);

    if (!card || startHeight === undefined) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      card.style.height = "";
      return;
    }

    requestAnimationFrame(() => {
      card.style.height = "";
      const endHeight = card.getBoundingClientRect().height;
      if (Math.abs(endHeight - startHeight) < 1) return;

      card.style.height = `${startHeight}px`;
      const animation = card.animate(
        [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
        { duration: 300, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" },
      );
      cardHeightAnimation.current = animation;
      animation.onfinish = () => {
        card.style.height = "";
        cardHeightAnimation.current = null;
      };
    });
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
      changeMode(nextMode);
      document.getElementById(`auth-tab-${nextMode}`)?.focus();
    }
  }

  const signingUp = mode === "sign-up";

  return (
    <div className="sign-in-page">
      <section
        aria-labelledby="sign-in-title"
        className="sign-in-card"
        ref={cardRef}
      >
        <div className="sign-in-content">
          <Image
            alt="Gusta"
            className="auth-logo"
            height={86}
            priority
            src="/gusta-logo.svg"
            width={350}
          />
          <div aria-label="Acesso à conta" className="auth-tabs" role="tablist">
            <button
              aria-controls="auth-form-panel"
              aria-selected={!signingUp}
              className={!signingUp ? "is-active" : undefined}
              id="auth-tab-sign-in"
              onClick={() => changeMode("sign-in")}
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
              onClick={() => changeMode("sign-up")}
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
            key={mode}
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
              showRememberMe={!signingUp}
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
      <footer className="sign-in-footer">
        © 2026 Gusta · Seus dados ficam protegidos
      </footer>
    </div>
  );
}
