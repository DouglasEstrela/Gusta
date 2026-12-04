import type { Metadata } from "next";
import Link from "next/link";
import {
  AgendaCalendar,
  type AgendaDay,
} from "@/features/agenda/components/agenda-calendar";
import { getAgendaRange, getAgendaTimezone } from "@/features/agenda/queries";
import { addDays, dateKeyFromInstant } from "@/features/agenda/recurrence";
import {
  formatAgendaDate,
  isDateKey,
  monthGridRange,
  shiftPeriod,
  startOfWeek,
} from "@/features/agenda/dates";

export const metadata: Metadata = { title: "Agenda" };

type SearchParams = Promise<{
  vista?: string | string[];
  data?: string | string[];
  tarefas?: string | string[];
}>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function route(view: string, date: string, includeTasks: boolean) {
  const query = new URLSearchParams({ vista: view, data: date });
  if (!includeTasks) query.set("tarefas", "0");
  return `/agenda?${query.toString()}`;
}

function periodTitle(view: string, date: string) {
  if (view === "mes")
    return formatAgendaDate(date, { month: "long", year: "numeric" });
  const end = addDays(startOfWeek(date), 6);
  if (date.slice(0, 7) === end.slice(0, 7)) {
    return `${formatAgendaDate(startOfWeek(date), { day: "numeric" })}–${formatAgendaDate(end, { day: "numeric", month: "long", year: "numeric" })}`;
  }
  return `${formatAgendaDate(startOfWeek(date), { day: "numeric", month: "short" })}–${formatAgendaDate(end, { day: "numeric", month: "short", year: "numeric" })}`;
}

export default async function AgendaPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const timezone = await getAgendaTimezone();
  const today = dateKeyFromInstant(new Date(), timezone);
  const requestedDate = first(params.data);
  const selectedDate =
    requestedDate && isDateKey(requestedDate) ? requestedDate : today;
  const requestedView = first(params.vista);
  const view =
    requestedView === "mes" || requestedView === "lista"
      ? requestedView
      : "semana";
  const tasksParam = params.tarefas;
  const includeTasks =
    tasksParam === undefined ||
    (Array.isArray(tasksParam) ? tasksParam.includes("1") : tasksParam !== "0");

  let rangeStart: string;
  let rangeEnd: string;
  if (view === "mes")
    ({ start: rangeStart, end: rangeEnd } = monthGridRange(selectedDate));
  else {
    rangeStart = startOfWeek(selectedDate);
    rangeEnd =
      view === "semana" ? addDays(rangeStart, 6) : addDays(rangeStart, 6);
  }
  const { items } = await getAgendaRange(rangeStart, rangeEnd, includeTasks);
  const days: AgendaDay[] = [];
  for (let day = rangeStart; day <= rangeEnd; day = addDays(day, 1)) {
    days.push({
      date: day,
      items: items.filter((item) => item.occurrenceDate === day),
    });
  }
  const shift = view === "mes" ? "month" : "day";
  const amount = view === "mes" ? 1 : 7;
  const previousDate = shiftPeriod(selectedDate, -amount, shift);
  const nextDate = shiftPeriod(selectedDate, amount, shift);
  const title = periodTitle(view, selectedDate);
  const noItems = items.length === 0;

  return (
    <div className="agenda-page">
      <header className="agenda-heading">
        <h1>Agenda</h1>
        <Link
          className="button-link"
          href={`/agenda/novo?data=${selectedDate}`}
        >
          Novo compromisso
        </Link>
      </header>
      <nav className="agenda-period-nav" aria-label="Navegação do período">
        <Link href={route(view, today, includeTasks)}>Hoje</Link>
        <Link
          href={route(view, previousDate, includeTasks)}
          aria-label="Período anterior"
        >
          Anterior
        </Link>
        <h2>{title}</h2>
        <Link
          href={route(view, nextDate, includeTasks)}
          aria-label="Próximo período"
        >
          Próximo
        </Link>
      </nav>
      <nav className="agenda-view-nav" aria-label="Visualização da agenda">
        <Link
          aria-current={view === "mes" ? "page" : undefined}
          href={route("mes", selectedDate, includeTasks)}
        >
          Mês
        </Link>
        <Link
          aria-current={view === "semana" ? "page" : undefined}
          href={route("semana", selectedDate, includeTasks)}
        >
          Semana
        </Link>
        <Link
          aria-current={view === "lista" ? "page" : undefined}
          href={route("lista", selectedDate, includeTasks)}
        >
          Lista
        </Link>
      </nav>
      <form method="get" action="/agenda" className="agenda-filters">
        <input type="hidden" name="data" value={selectedDate} />
        <label htmlFor="agenda-view">Visualização</label>
        <select id="agenda-view" name="vista" defaultValue={view}>
          <option value="mes">Mês</option>
          <option value="semana">Semana</option>
          <option value="lista">Lista</option>
        </select>
        <input type="hidden" name="tarefas" value="0" />
        <label className="agenda-checkbox-label">
          <input
            type="checkbox"
            name="tarefas"
            value="1"
            defaultChecked={includeTasks}
          />
          Mostrar tarefas
        </label>
        <button type="submit">Aplicar</button>
      </form>
      {noItems ? (
        <p className="agenda-empty">
          Nada agendado neste período.{" "}
          <Link href={`/agenda/novo?data=${selectedDate}`}>
            Novo compromisso
          </Link>
        </p>
      ) : (
        <AgendaCalendar days={days} view={view} timezone={timezone} />
      )}
    </div>
  );
}
