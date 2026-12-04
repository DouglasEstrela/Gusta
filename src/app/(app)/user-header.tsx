import { redirect } from "next/navigation";
import { signOut } from "@/features/auth/actions";
import { getCurrentUser } from "@/lib/auth/current-user";
import {
  getEquippedIdentity,
  type EquippedIdentity,
} from "@/features/loja/queries";
import { Identity } from "@/features/loja/components/identity";
import { VoiceAssistant } from "@/features/voz/components/VoiceAssistant";

export async function UserHeader() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/entrar?proximo=%2F");
  }

  let equipped: EquippedIdentity | null = null;
  try {
    equipped = await getEquippedIdentity();
  } catch {
    // A falha da loja não deve ocultar o cabeçalho da conta.
  }

  return (
    <div className="user-header">
      <Identity displayName={user.displayName} equipped={equipped} />
      <VoiceAssistant />
      <form action={signOut}>
        <button type="submit">Sair</button>
      </form>
    </div>
  );
}
