import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { signOut } from "@/features/auth/actions";
import { getCurrentUser } from "@/lib/auth/current-user";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/entrar?proximo=%2F");
  }

  return (
    <>
      <header>
        <p>{user.displayName}</p>
        <form action={signOut}>
          <button type="submit">Sair</button>
        </form>
      </header>
      {children}
    </>
  );
}
