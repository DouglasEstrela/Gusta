import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteEventForm } from "@/features/agenda/components/delete-event-form";
import { eventCategoryName } from "@/features/agenda/categories";
import { getAgendaTimezone, getEventById } from "@/features/agenda/queries";
import { dateAndTimeInTimezone } from "@/features/agenda/recurrence";

export const metadata: Metadata = { title: "Compromisso" };

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [event, timezone] = await Promise.all([
    getEventById(id),
    getAgendaTimezone(),
  ]);
  if (!event) notFound();
  const start = dateAndTimeInTimezone(event.starts_at, timezone);
  const end = dateAndTimeInTimezone(event.ends_at, timezone);
  const dateLabel = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${start.date}T12:00:00Z`));
  return (
    <article className="agenda-event-detail">
      <h1>{event.title}</h1>
      <p>Categoria: {eventCategoryName(event.category)}</p>
      <p>{dateLabel}</p>
      <p>{event.all_day ? "Dia inteiro" : `${start.time}–${end.time}`}</p>
      {event.location && <p>Local: {event.location}</p>}
      {event.description && <p>{event.description}</p>}
      {event.recurrence === "weekly" && (
        <p>
          Série semanal. As ações de edição e exclusão afetam a série inteira.
        </p>
      )}
      <div className="home-actions">
        <Link href={`/agenda/${event.id}/editar`}>Editar</Link>
        <DeleteEventForm
          id={event.id}
          title={event.title}
          recurring={event.recurrence === "weekly"}
        />
        <Link href="/agenda">Voltar à agenda</Link>
      </div>
    </article>
  );
}
