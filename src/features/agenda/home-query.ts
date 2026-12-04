import { getAgendaRange, getAgendaTimezone } from "@/features/agenda/queries";
import type { AgendaEventItem } from "@/features/agenda/queries";
import { addDays, dateKeyFromInstant } from "@/features/agenda/recurrence";

export async function readUpcomingEvents() {
  try {
    const timezone = await getAgendaTimezone();
    const today = dateKeyFromInstant(new Date(), timezone);
    const { items } = await getAgendaRange(today, addDays(today, 6), false);
    const now = Date.now();
    const events = items
      .filter((item): item is AgendaEventItem => item.kind === "evento")
      .filter((item) => item.all_day || Date.parse(item.starts_at) >= now)
      .filter(
        (item, index, all) =>
          all.findIndex(
            (candidate) =>
              candidate.id === item.id &&
              candidate.occurrenceDate === item.occurrenceDate,
          ) === index,
      )
      .slice(0, 3);
    return { events, timezone };
  } catch {
    return null;
  }
}
