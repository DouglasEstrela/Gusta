import { Suspense } from "react";
import Link from "next/link";
import { confirmEmail } from "@/features/auth/actions";
import { confirmEmailSchema } from "@/features/auth/schemas";

type ConfirmEmailPageProps = {
  searchParams: Promise<{
    token_hash?: string | string[];
    type?: string | string[];
    next?: string | string[];
  }>;
};

export default async function ConfirmEmailPage({
  searchParams,
}: ConfirmEmailPageProps) {
  return (
    <Suspense fallback={<p>Carregando confirmação…</p>}>
      <ConfirmEmailPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ConfirmEmailPageContent({
  searchParams,
}: ConfirmEmailPageProps) {
  const params = await searchParams;
  const tokenHash =
    typeof params.token_hash === "string" ? params.token_hash : "";
  const type = typeof params.type === "string" ? params.type : "";
  const next = typeof params.next === "string" ? params.next : "/";
  const parsed = confirmEmailSchema.safeParse({ tokenHash, type, next });

  if (!parsed.success) {
    return (
      <>
        <h1>Link de confirmação inválido</h1>
        <p>Solicite uma nova confirmação e tente novamente.</p>
        <Link href="/entrar">Ir para entrar</Link>
      </>
    );
  }

  return (
    <>
      <h1>Confirme seu e-mail</h1>
      <p>O link está pronto. Confirme abaixo para ativar sua conta no GUSTA.</p>
      <form action={confirmEmail}>
        <input name="tokenHash" type="hidden" value={parsed.data.tokenHash} />
        <input name="type" type="hidden" value={parsed.data.type} />
        <input name="next" type="hidden" value={parsed.data.next} />
        <button type="submit">Confirmar e continuar</button>
      </form>
    </>
  );
}
