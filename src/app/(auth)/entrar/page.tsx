import Link from "next/link";
import { signIn } from "@/features/auth/actions";
import { AuthForm, type AuthField } from "@/features/auth/components/auth-form";
import { safeRedirect } from "@/lib/auth/redirect";

const fields: AuthField[] = [
  { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Senha",
    type: "password",
    autoComplete: "current-password",
  },
];

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ proximo?: string | string[]; erro?: string }>;
}) {
  const params = await searchParams;
  const next = safeRedirect(params.proximo);

  return (
    <>
      <h1>Entrar</h1>
      {params.erro === "link-invalido" ? (
        <p role="alert">Este link expirou ou não é válido. Solicite outro.</p>
      ) : null}
      <AuthForm
        action={signIn}
        fields={fields}
        next={next}
        pendingLabel="Entrando…"
        submitLabel="Entrar"
        successMessage=""
      />
      <p>
        <Link href="/esqueci-senha">Esqueci minha senha</Link>
      </p>
      <p>
        Ainda não tem uma conta? <Link href="/cadastro">Cadastre-se</Link>
      </p>
    </>
  );
}
