import { Suspense } from "react";
import { redirect } from "next/navigation";
import { updatePassword } from "@/features/auth/actions";
import { AuthForm, type AuthField } from "@/features/auth/components/auth-form";
import { getCurrentUser } from "@/lib/auth/current-user";

const fields: AuthField[] = [
  {
    name: "password",
    label: "Nova senha",
    type: "password",
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Confirme a nova senha",
    type: "password",
    autoComplete: "new-password",
  },
];

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p>Carregando…</p>}>
      <ResetPasswordForm />
    </Suspense>
  );
}

async function ResetPasswordForm() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/entrar?proximo=%2Fredefinir-senha");
  }

  return (
    <>
      <h1>Redefinir senha</h1>
      <AuthForm
        action={updatePassword}
        fields={fields}
        pendingLabel="Salvando…"
        submitLabel="Salvar nova senha"
        successMessage="Senha redefinida."
      />
    </>
  );
}
