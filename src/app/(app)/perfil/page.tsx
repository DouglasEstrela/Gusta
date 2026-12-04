import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Identity } from "@/features/loja/components/identity";
import { getEquippedIdentity } from "@/features/loja/queries";
import { longDateInTimezone } from "@/features/inicio/dates";
import { formatDateRange } from "@/features/perfil/stats";
import { getProfileData } from "@/features/perfil/queries";
import { ProfileNameForm } from "@/features/perfil/components/profile-name-form";

export const metadata: Metadata = { title: "Perfil" };

function number(value: number) {
  return new Intl.NumberFormat("pt-BR").format(value);
}

export default async function ProfilePage() {
  const [data, equipped] = await Promise.all([
    getProfileData(),
    getEquippedIdentity().catch(() => null),
  ]);
  if (!data) redirect("/entrar?proximo=%2Fperfil");
  const { profile, rewards, stats } = data;

  return (
    <div className="profile-page">
      <h1>Perfil</h1>

      <section
        className="profile-section"
        aria-labelledby="profile-identity-title"
      >
        <h2 id="profile-identity-title">Identidade</h2>
        <Identity displayName={profile.display_name} equipped={equipped} />
        <p>
          Membro desde{" "}
          {longDateInTimezone(new Date(profile.created_at), profile.timezone)}.
        </p>
        <Link href="/loja">Personalizar na loja</Link>
      </section>

      <section className="profile-section" aria-labelledby="profile-data-title">
        <h2 id="profile-data-title">Seus dados</h2>
        <p>
          E-mail: <strong>{data.email}</strong>
        </p>
        <ProfileNameForm
          displayName={profile.display_name}
          timezone={profile.timezone}
        />
      </section>

      <section
        className="profile-section"
        aria-labelledby="profile-level-title"
      >
        <h2 id="profile-level-title">Nível</h2>
        <p>
          Nível {number(rewards.level.nivel)} · {number(rewards.total_xp)} XP ·{" "}
          {number(rewards.coins)} moedas
        </p>
        <progress
          className="profile-progress"
          value={rewards.level.xpNoNivel}
          max={rewards.level.xpParaProximo}
          aria-label="Progresso de XP até o próximo nível"
        />
        <p>
          {number(rewards.level.xpNoNivel)} de{" "}
          {number(rewards.level.xpParaProximo)} XP
        </p>
        <p>
          <Link href="/recompensas">Ver extrato</Link>
        </p>
        <p>
          Você tem {number(data.ownedItems)} itens.{" "}
          <Link href="/loja">Ver loja</Link>
        </p>
      </section>

      <section
        className="profile-section"
        aria-labelledby="profile-numbers-title"
      >
        <h2 id="profile-numbers-title">Seus números</h2>
        <ul className="profile-stat-list">
          <li>
            <Link href="/tarefas?status=pendentes">
              Tarefas pendentes: {number(stats.tasks.pending)}
            </Link>
          </li>
          <li>
            <Link href="/tarefas?prazo=atrasadas">
              Tarefas atrasadas: {number(stats.tasks.overdue)}
            </Link>
          </li>
          <li>
            <Link href="/tarefas?status=concluidas">
              Tarefas concluídas nesta semana:{" "}
              {number(stats.tasks.completedWeek)}
            </Link>
          </li>
          <li>
            <Link href="/tarefas?status=concluidas">
              Tarefas concluídas nos últimos 30 dias:{" "}
              {number(stats.tasks.completed30)}
            </Link>
          </li>
          <li>
            <Link href="/tarefas?status=concluidas">
              Tarefas concluídas no total: {number(stats.tasks.completedTotal)}
            </Link>
          </li>
          <li>
            <Link href="/metas?status=ativas">
              Metas ativas: {number(stats.goals.active)}
            </Link>
          </li>
          <li>
            <Link href="/metas?status=concluidas">
              Metas concluídas: {number(stats.goals.completed)}
            </Link>
          </li>
          <li>
            <Link href="/habitos">
              Hábitos ativos: {number(stats.habits.active)}
            </Link>
          </li>
          <li>
            <Link href="/habitos">
              Check-ins de hábitos em 30 dias: {number(stats.habits.checkins30)}
            </Link>
          </li>
          <li>
            <Link href="/autocuidado">
              Dias com registro de autocuidado em 30 dias:{" "}
              {number(stats.selfcare.days30)}
            </Link>
          </li>
          <li>
            <Link href="/diario">
              Entradas no diário neste mês: {number(stats.diary.month)}
            </Link>
          </li>
          <li>
            <Link href="/diario">
              Entradas no diário no total: {number(stats.diary.total)}
            </Link>
          </li>
        </ul>
      </section>

      <section
        className="profile-section"
        aria-labelledby="profile-weeks-title"
      >
        <h2 id="profile-weeks-title">Últimas 4 semanas</h2>
        {!stats.hasRecentActivity ? (
          <p>Ainda sem atividade registrada nas últimas semanas.</p>
        ) : (
          <div className="profile-table-wrapper">
            <table className="profile-weeks-table">
              <caption className="visually-hidden">
                Atividades registradas por semana
              </caption>
              <thead>
                <tr>
                  <th scope="col">Semana</th>
                  <th scope="col">Tarefas concluídas</th>
                  <th scope="col">Hábitos cumpridos</th>
                  <th scope="col">Entradas de diário</th>
                </tr>
              </thead>
              <tbody>
                {stats.weeks.map((week) => (
                  <tr key={week.start}>
                    <th scope="row">
                      {week.current && <span>Esta semana · </span>}
                      {formatDateRange(week.start, week.end)}
                    </th>
                    <td>{number(week.tasks)}</td>
                    <td>{number(week.habits)}</td>
                    <td>{number(week.diary)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
