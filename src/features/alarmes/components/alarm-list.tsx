"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  markAllEventsRead,
  markEventRead,
  type ReminderActionState,
} from "../actions";
import { formatReminderDate, repeatLabel } from "../dates";
import { ReminderControls } from "./reminder-controls";

const initialState: ReminderActionState = { ok: false };
type Reminder = {
  id: string;
  title: string;
  next_fire_at: string | null;
  repeat: string;
  active: boolean;
};
type Event = {
  id: string;
  title: string;
  fired_at: string;
  read_at: string | null;
};

function ReadButton({ id }: { id: string }) {
  const [state, action, pending] = useActionState(markEventRead, initialState);
  return (
    <form action={action}>
      <input name="id" type="hidden" value={id} />
      <button disabled={pending} type="submit">
        Marcar como lido
      </button>
      {state.formError && <span role="status">{state.formError}</span>}
    </form>
  );
}

function MarkAllReadButton({ unreadCount }: { unreadCount: number }) {
  const [state, action, pending] = useActionState(
    markAllEventsRead,
    initialState,
  );
  return (
    <form action={action}>
      <button disabled={pending} type="submit">
        {pending
          ? "Atualizando..."
          : `Marcar todos como lidos (${unreadCount})`}
      </button>
      {state.formError && <p role="status">{state.formError}</p>}
    </form>
  );
}

export function AlarmList({
  timezone,
  reminders,
  events,
  unreadCount,
  eventPage,
  eventCount,
}: {
  timezone: string;
  reminders: Reminder[];
  events: Event[];
  unreadCount: number;
  eventPage: number;
  eventCount: number;
}) {
  const active = reminders.filter((item) => item.active && item.next_fire_at);
  const inactive = reminders.filter(
    (item) => !item.active || !item.next_fire_at,
  );
  return (
    <div className="reminder-page">
      <section aria-labelledby="events-heading">
        <h2 id="events-heading">Disparados</h2>
        {unreadCount > 0 && <MarkAllReadButton unreadCount={unreadCount} />}
        {events.length === 0 ? (
          <p>Os avisos disparados aparecerão aqui.</p>
        ) : (
          <ul>
            {events.map((event) => (
              <li key={event.id}>
                <h3>{event.title}</h3>
                <p>
                  {formatReminderDate(event.fired_at, timezone)} ·{" "}
                  {event.read_at ? "Lido" : "Novo"}
                </p>
                {!event.read_at && <ReadButton id={event.id} />}
              </li>
            ))}
          </ul>
        )}
        {eventCount > 20 && (
          <nav aria-label="Paginação dos avisos" className="reminder-controls">
            {eventPage > 1 && (
              <Link href={`/alarmes?page=${eventPage - 1}`}>
                Avisos anteriores
              </Link>
            )}
            {eventPage * 20 < eventCount && (
              <Link href={`/alarmes?page=${eventPage + 1}`}>
                Avisos seguintes
              </Link>
            )}
          </nav>
        )}
      </section>
      <section aria-labelledby="upcoming-heading">
        <h2 id="upcoming-heading">Próximos</h2>
        {active.length === 0 ? (
          <div>
            <p>Nenhum lembrete programado.</p>
            <p>Crie um lembrete para receber um aviso no horário escolhido.</p>
            <a href="/alarmes/novo">Novo lembrete</a>
          </div>
        ) : (
          <ul>
            {active.map((item) => (
              <li key={item.id}>
                <h3>{item.title}</h3>
                <p>
                  {formatReminderDate(item.next_fire_at!, timezone)} ·{" "}
                  {repeatLabel(item.repeat)}
                </p>
                <ReminderControls active id={item.id} title={item.title} />
              </li>
            ))}
          </ul>
        )}
      </section>
      {inactive.length > 0 && (
        <details>
          <summary>Pausados e concluídos ({inactive.length})</summary>
          <ul>
            {inactive.map((item) => (
              <li key={item.id}>
                <h3>{item.title}</h3>
                <p>{repeatLabel(item.repeat)}</p>
                <ReminderControls
                  active={false}
                  id={item.id}
                  title={item.title}
                />
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
