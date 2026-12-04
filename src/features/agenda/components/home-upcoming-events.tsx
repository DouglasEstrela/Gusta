import Link from "next/link";
import { eventCategoryName } from "@/features/agenda/categories";
import { readUpcomingEvents } from "@/features/agenda/home-query";

export async function HomeUpcomingEvents() {
  const result = await readUpcomingEvents();
  if (!result)
    return (
      <section className="home-block">
        <h2>Próximos compromissos</h2>
        <p role="alert">Este bloco não está disponível no momento.</p>
      </section>
    );
  const { events, timezone } = result;
  return (
    <section className="home-block" aria-labelledby="upcoming-events-title">
      <div className="home-block-heading">
        <h2 id="upcoming-events-title">Próximos compromissos</h2>
        <Link href="/agenda">Abrir agenda</Link>
      </div>
      {events.length ? (
        <ul className="agenda-items home-upcoming-list">
          {events.map((event, index) => {
            const date = new Intl.DateTimeFormat("pt-BR", {
              weekday: "short",
              day: "numeric",
              month: "short",
              timeZone: "UTC",
            }).format(new Date(`${event.occurrenceDate}T12:00:00Z`));
            const time = event.all_day
              ? "Dia inteiro"
              : new Intl.DateTimeFormat("pt-BR", {
                  timeZone: timezone,
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(new Date(event.starts_at));
            return (
              <li
                key={`${event.id}-${event.occurrenceDate}-${index}`}
                className="agenda-item"
              >
                <time dateTime={event.starts_at}>
                  {date} · {time}
                </time>
                <Link
                  href={`/agenda/${event.id}`}
                  className="agenda-item-title"
                >
                  {event.title}
                </Link>
                <span>{eventCategoryName(event.category)}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p>
          Nenhum compromisso nos próximos dias.{" "}
          <Link href="/agenda/novo">Novo compromisso</Link>
        </p>
      )}
    </section>
  );
}
