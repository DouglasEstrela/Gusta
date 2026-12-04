import { Suspense } from "react";
import Link from "next/link";
import { signIn } from "@/features/auth/actions";
import { AuthForm, type AuthField } from "@/features/auth/components/auth-form";
import { safeRedirect } from "@/lib/auth/redirect";

const fields: AuthField[] = [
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

type SignInPageProps = {
  searchParams: Promise<{ proximo?: string | string[]; erro?: string }>;
};

export default function SignInPage(props: SignInPageProps) {
  return (
    <Suspense fallback={<p>Carregando…</p>}>
      <SignInPageContent searchParams={props.searchParams} />
    </Suspense>
  );
}

async function SignInPageContent({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const next = safeRedirect(params.proximo);

  return (
    <div className="sign-in-page">
      <section aria-labelledby="sign-in-title" className="sign-in-card">
        <nav aria-label="Acesso à conta" className="auth-tabs">
          <Link aria-current="page" href="/entrar">
            Entrar
          </Link>
          <Link href="/cadastro">Criar conta</Link>
        </nav>
        <h1 id="sign-in-title">Que bom te ver de volta</h1>
        <p className="sign-in-description">
          Entre para continuar cuidando da sua rotina e do seu bem-estar.
        </p>
        {params.erro === "link-invalido" ? (
          <p className="sign-in-error" role="alert">
            Este link expirou ou não é válido. Solicite outro.
          </p>
        ) : null}
        <AuthForm
          action={signIn}
          beforeSubmit={
            <Link className="auth-forgot-link" href="/esqueci-senha">
              Esqueci a senha
            </Link>
          }
          fields={fields}
          next={next}
          pendingLabel="Entrando…"
          submitLabel="Entrar"
          successMessage=""
        />
      </section>
    </div>
  );
}
