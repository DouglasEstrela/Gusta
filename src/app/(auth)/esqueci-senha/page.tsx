import Link from "next/link";
import { requestPasswordReset } from "@/features/auth/actions";
import { AuthForm, type AuthField } from "@/features/auth/components/auth-form";

const fields: AuthField[] = [
  { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
];

export default function ForgotPasswordPage() {
  return (
    <>
      <h1>Recuperar senha</h1>
      <AuthForm
        action={requestPasswordReset}
        fields={fields}
        pendingLabel="Enviando…"
        submitLabel="Enviar instruções"
        successMessage="Se o e-mail estiver cadastrado, você receberá instruções para redefinir sua senha."
      />
      <p>
        <Link href="/entrar">Voltar para entrar</Link>
      </p>
    </>
  );
}
