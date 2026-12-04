import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signOut } from "@/features/auth/actions";
import { getProfileBasics } from "@/features/perfil/queries";
import { listTimezones } from "@/features/perfil/timezones";
import {
  PasswordForm,
  TimezoneForm,
} from "@/features/perfil/components/settings-forms";

export const metadata: Metadata = { title: "Configurações" };

export default async function SettingsPage() {
  const data = await getProfileBasics();
  if (!data) redirect("/entrar?proximo=%2Fconfiguracoes");

  return (
    <div className="profile-page">
      <h1>Configurações</h1>
      <section
        className="profile-section"
        aria-labelledby="settings-timezone-title"
      >
        <h2 id="settings-timezone-title">Fuso horário</h2>
        <TimezoneForm
          displayName={data.display_name}
          timezone={data.timezone}
          timezones={listTimezones()}
        />
        <p>
          O fuso define o que é “hoje” em tarefas, agenda, hábitos, diário e
          recompensas.
        </p>
      </section>
      <section
        className="profile-section"
        aria-labelledby="settings-password-title"
      >
        <h2 id="settings-password-title">Alterar senha</h2>
        <PasswordForm />
      </section>
      <section
        className="profile-section"
        aria-labelledby="settings-session-title"
      >
        <h2 id="settings-session-title">Sessão</h2>
        <form action={signOut}>
          <button type="submit">Sair</button>
        </form>
      </section>
    </div>
  );
}
