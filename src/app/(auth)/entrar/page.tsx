import { Suspense } from "react";
import { signIn, signUp } from "@/features/auth/actions";
import { SignInScreen } from "@/features/auth/components/sign-in-screen";
import { safeRedirect } from "@/lib/auth/redirect";

type SignInPageProps = {
  searchParams: Promise<{
    proximo?: string | string[];
    erro?: string;
    modo?: string;
  }>;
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
    <SignInScreen
      error={params.erro}
      initialMode={params.modo === "cadastro" ? "sign-up" : "sign-in"}
      next={next}
      signInAction={signIn}
      signUpAction={signUp}
    />
  );
}
