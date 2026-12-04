"use client";

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createEvent,
  updateEvent,
  type EventActionState,
} from "@/features/agenda/actions";
import { eventCategories } from "@/features/agenda/categories";
import { dateAndTimeInTimezone } from "@/features/agenda/recurrence";
import type { Event } from "@/features/agenda/queries";

const initialState: EventActionState = { ok: false };
const weekdays = [
  { value: 0, label: "Domingo" },
  { value: 1, label: "Segunda-feira" },
  { value: 2, label: "Terça-feira" },
  { value: 3, label: "Quarta-feira" },
  { value: 4, label: "Quinta-feira" },
  { value: 5, label: "Sexta-feira" },
  { value: 6, label: "Sábado" },
];

export function EventForm({
  event,
  timezone,
  initialDate,
}: {
  event?: Event;
  timezone: string;
  initialDate?: string;
}) {
  const router = useRouter();
  const action = event ? updateEvent : createEvent;
  const [state, formAction, pending] = useActionState(action, initialState);
  const start = event
    ? dateAndTimeInTimezone(event.starts_at, timezone)
    : { date: initialDate ?? "", time: "09:00" };
  const end = event
    ? dateAndTimeInTimezone(event.ends_at, timezone)
    : { date: initialDate ?? "", time: "10:00" };
  const fieldError = (field: string) => state.fieldErrors?.[field]?.[0];

  useEffect(() => {
    if (state.ok) {
      router.push("/agenda");
      router.refresh();
    }
  }, [router, state.ok]);

  return (
    <form action={formAction} className="task-form agenda-event-form">
      {event && <input type="hidden" name="id" value={event.id} />}
      <p>Os horários usam o fuso do seu perfil ({timezone}).</p>
      <label htmlFor="event-title">Título</label>
      <input
        id="event-title"
        name="title"
        required
        maxLength={200}
        defaultValue={event?.title}
        aria-invalid={Boolean(fieldError("title"))}
        aria-describedby={fieldError("title") ? "event-title-error" : undefined}
      />
      {fieldError("title") && (
        <p id="event-title-error" className="field-error">
          {fieldError("title")}
        </p>
      )}

      <label htmlFor="event-category">Categoria</label>
      <select
        id="event-category"
        name="category"
        defaultValue={event?.category ?? "outro"}
      >
        {eventCategories.map((category) => (
          <option key={category.key} value={category.key}>
            {category.name}
          </option>
        ))}
      </select>
      {fieldError("category") && (
        <p className="field-error">{fieldError("category")}</p>
      )}

      <label className="agenda-checkbox-label" htmlFor="event-all-day">
        <input
          id="event-all-day"
          type="checkbox"
          name="allDay"
          value="true"
          defaultChecked={event?.all_day ?? false}
        />
        Dia inteiro
      </label>

      <label htmlFor="event-start-date">Início · data</label>
      <input
        id="event-start-date"
        name="startDate"
        type="date"
        required
        defaultValue={start.date}
        aria-invalid={Boolean(fieldError("startDate"))}
      />
      {fieldError("startDate") && (
        <p className="field-error">{fieldError("startDate")}</p>
      )}
      <label htmlFor="event-start-time">Início · horário</label>
      <input
        id="event-start-time"
        name="startTime"
        type="time"
        required
        defaultValue={start.time}
      />
      {fieldError("startTime") && (
        <p className="field-error">{fieldError("startTime")}</p>
      )}
      <label htmlFor="event-end-date">Fim · data</label>
      <input
        id="event-end-date"
        name="endDate"
        type="date"
        required
        defaultValue={end.date}
        aria-invalid={Boolean(fieldError("endDate"))}
      />
      {fieldError("endDate") && (
        <p className="field-error">{fieldError("endDate")}</p>
      )}
      <label htmlFor="event-end-time">Fim · horário</label>
      <input
        id="event-end-time"
        name="endTime"
        type="time"
        required
        defaultValue={end.time}
      />
      {fieldError("endTime") && (
        <p className="field-error">{fieldError("endTime")}</p>
      )}

      <label htmlFor="event-location">Local</label>
      <input
        id="event-location"
        name="location"
        maxLength={200}
        defaultValue={event?.location ?? ""}
        aria-invalid={Boolean(fieldError("location"))}
      />
      {fieldError("location") && (
        <p className="field-error">{fieldError("location")}</p>
      )}
      <label htmlFor="event-description">Descrição</label>
      <textarea
        id="event-description"
        name="description"
        maxLength={2000}
        rows={4}
        defaultValue={event?.description ?? ""}
        aria-invalid={Boolean(fieldError("description"))}
      />
      {fieldError("description") && (
        <p className="field-error">{fieldError("description")}</p>
      )}

      <label htmlFor="event-recurrence">Repetição</label>
      <select
        id="event-recurrence"
        name="recurrence"
        defaultValue={event?.recurrence ?? "none"}
      >
        <option value="none">Não repete</option>
        <option value="weekly">Toda semana</option>
      </select>
      {fieldError("recurrence") && (
        <p className="field-error">{fieldError("recurrence")}</p>
      )}
      <fieldset className="agenda-weekdays">
        <legend>Dias da semana da série</legend>
        {weekdays.map((day) => (
          <label key={day.value} className="agenda-checkbox-label">
            <input
              type="checkbox"
              name="weekdays"
              value={day.value}
              defaultChecked={
                event?.recurrence_weekdays?.includes(day.value) ?? false
              }
            />
            {day.label}
          </label>
        ))}
        {fieldError("weekdays") && (
          <p className="field-error">{fieldError("weekdays")}</p>
        )}
      </fieldset>
      <label htmlFor="event-until">Repetir até (opcional)</label>
      <input
        id="event-until"
        name="recurrenceUntil"
        type="date"
        defaultValue={event?.recurrence_until ?? ""}
        aria-invalid={Boolean(fieldError("recurrenceUntil"))}
      />
      {fieldError("recurrenceUntil") && (
        <p className="field-error">{fieldError("recurrenceUntil")}</p>
      )}

      {event?.recurrence === "weekly" && (
        <p>As alterações valem para toda a série.</p>
      )}
      <p className="task-action-message" aria-live="polite">
        {state.formError}
      </p>
      <div className="home-actions">
        <button type="submit" disabled={pending}>
          {pending ? "Salvando…" : "Salvar compromisso"}
        </button>
        <Link href="/agenda">Cancelar</Link>
      </div>
    </form>
  );
}
