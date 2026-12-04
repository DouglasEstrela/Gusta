import type { Metadata } from "next";
import Link from "next/link";
import { addDateDays } from "@/lib/date-keys";
import { getHabitsForDay } from "@/features/habitos/queries";
import {
  HabitCheckin,
  HabitStatus,
} from "@/features/habitos/components/habit-actions";

export const metadata: Metadata = { title: "Hábitos" };

function dateLabel(day: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
}

export default async function HabitosPage({
  searchParams,
}: {
  searchParams: Promise<{ data?: string | string[] }>;
}) {
  const params = await searchParams;
  const requested = Array.isArray(params.data) ? params.data[0] : params.data;
  const result = await getHabitsForDay(requested);
  const previous = addDateDays(result.selectedDay, -1);
  return (
    <div className="habits-page">
      <h1>Hábitos</h1>
      <nav aria-label="Selecionar dia" className="home-actions">
        <Link href={`/habitos?data=${previous}`}>Dia anterior</Link>
        {result.selectedDay !== result.today && (
          <Link href={`/habitos?data=${result.today}`}>Hoje</Link>
        )}
        <time dateTime={result.selectedDay}>
          {dateLabel(result.selectedDay)}
        </time>
      </nav>
      <section className="home-block" aria-labelledby="habits-today-title">
        <h2 id="habits-today-title">Hábitos previstos</h2>
        {result.active.length ? (
          <ul className="task-list">
            {result.active.map((habit) => (
              <li className="task-item habit-row" key={habit.id}>
                <div className="task-item-content">
                  <p className="task-title">{habit.title}</p>
                  <p>{habit.weekSummary.label}</p>
                  <Link href={`/habitos/${habit.id}/editar`}>Editar</Link>
                </div>
                <HabitCheckin
                  habitId={habit.id}
                  day={result.selectedDay}
                  checked={habit.checked}
                  title={habit.title}
                />
              </li>
            ))}
          </ul>
        ) : !result.hasAnyHabits ? (
          <div>
            <p>
              Hábitos ajudam a acompanhar ações que você escolhe praticar com
              regularidade.
            </p>
            <Link href="/habitos/novo">Criar primeiro hábito</Link>
          </div>
        ) : (
          <p>Nenhum hábito previsto para este dia.</p>
        )}
        {result.active.length > 0 && (
          <p>
            Um dia sem marcação continua sendo apenas um registro em aberto.
          </p>
        )}
      </section>
      {result.hasAnyHabits && (
        <div className="home-actions">
          <Link href="/habitos/novo">Novo hábito</Link>
        </div>
      )}
      {result.archived.length > 0 && (
        <details className="home-block">
          <summary>Arquivados ({result.archived.length})</summary>
          <ul className="task-list">
            {result.archived.map((habit) => (
              <li className="task-item" key={habit.id}>
                <Link href={`/habitos/${habit.id}/editar`}>{habit.title}</Link>
                <HabitStatus id={habit.id} status="archived" />
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
