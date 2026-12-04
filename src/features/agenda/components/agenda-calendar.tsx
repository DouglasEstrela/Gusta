import Link from "next/link";
import { AgendaEventItemView } from "@/features/agenda/components/agenda-event-item";
import { AgendaTaskItemView } from "@/features/agenda/components/agenda-task-item";
import type { AgendaItem } from "@/features/agenda/queries";

export type AgendaDay = { date: string; items: AgendaItem[] };

function DayItem({
  item,
  compact,
  timezone,
}: {
  item: AgendaItem;
  compact: boolean;
  timezone: string;
}) {
  return item.kind === "evento" ? (
    <AgendaEventItemView item={item} timezone={timezone} compact={compact} />
  ) : (
    <AgendaTaskItemView item={item} compact={compact} />
  );
}

function DayHeading({ day }: { day: AgendaDay }) {
  const label = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${day.date}T12:00:00Z`));
  const href = `/agenda?vista=semana&data=${day.date}`;
  return (
    <h2>
      <Link href={href} aria-label={`Abrir semana de ${label}`}>
        {label}
      </Link>
    </h2>
  );
}

export function AgendaCalendar({
  days,
  view,
  timezone,
}: {
  days: AgendaDay[];
  view: "mes" | "semana" | "lista";
  timezone: string;
}) {
  if (view === "lista") {
    const occupied = days.filter((day) => day.items.length > 0);
    return occupied.length ? (
      <div className="agenda-list-view">
        {occupied.map((day) => (
          <section key={day.date} className="agenda-day-list">
            <DayHeading day={day} />
            <ul className="agenda-items">
              {day.items.map((item, index) => (
                <DayItem
                  key={`${item.kind}-${item.id}-${item.occurrenceDate}-${index}`}
                  item={item}
                  compact={false}
                  timezone={timezone}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
    ) : null;
  }

  if (view === "mes") {
    return (
      <div className="agenda-month-calendar">
        <div className="agenda-month-weekdays" aria-hidden="true">
          <span>Seg</span>
          <span>Ter</span>
          <span>Qua</span>
          <span>Qui</span>
          <span>Sex</span>
          <span>Sáb</span>
          <span>Dom</span>
        </div>
        <div
          className="agenda-month-grid"
          role="list"
          aria-label="Calendário mensal"
        >
          {days.map((day) => {
            const visible = day.items.slice(0, 3);
            const more = day.items.length - visible.length;
            return (
              <section
                className="agenda-month-day"
                key={day.date}
                role="listitem"
              >
                <h2>
                  <Link href={`/agenda?vista=semana&data=${day.date}`}>
                    {Number(day.date.slice(-2))}
                  </Link>
                </h2>
                <ul className="agenda-items">
                  {visible.map((item, index) => (
                    <DayItem
                      key={`${item.kind}-${item.id}-${item.occurrenceDate}-${index}`}
                      item={item}
                      compact
                      timezone={timezone}
                    />
                  ))}
                </ul>
                {more > 0 && <p>+{more}</p>}
              </section>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="agenda-week-grid">
      {days.map((day) => (
        <section className="agenda-week-day" key={day.date}>
          <DayHeading day={day} />
          {day.items.length ? (
            <ul className="agenda-items">
              {day.items.map((item, index) => (
                <DayItem
                  key={`${item.kind}-${item.id}-${item.occurrenceDate}-${index}`}
                  item={item}
                  compact={false}
                  timezone={timezone}
                />
              ))}
            </ul>
          ) : (
            <p>Nada agendado neste dia.</p>
          )}
        </section>
      ))}
    </div>
  );
}
