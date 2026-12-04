import Link from "next/link";
import { signUp } from "@/features/auth/actions";
import { AuthForm, type AuthField } from "@/features/auth/components/auth-form";

const fields: AuthField[] = [
  { name: "displayName", label: "Nome", type: "text", autoComplete: "name" },
  { name: "email", label: "E-mail", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Senha",
    type: "password",
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Confirme sua senha",
    type: "password",
    autoComplete: "new-password",
  },
];

export default function SignUpPage() {
  return (
    <>
      <h1>Cadastro</h1>
      <AuthForm
        action={signUp}
        fields={fields}
        pendingLabel="Cadastrando…"
        submitLabel="Criar conta"
        successMessage="Confira seu e-mail. Se o cadastro puder ser concluído, enviaremos uma mensagem."
      />
      <p>
        Já tem uma conta? <Link href="/entrar">Entrar</Link>
      </p>
    </>
  );
}
