import { redirect } from "next/navigation";
import { signOut } from "@/features/auth/actions";
import { getCurrentUser } from "@/lib/auth/current-user";

export async function UserHeader() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/entrar?proximo=%2F");
  }

  return (
    <div className="user-header">
      <p>{user.displayName}</p>
      <form action={signOut}>
        <button type="submit">Sair</button>
      </form>
    </div>
  );
}
