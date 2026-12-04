import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { isOverdue } from "@/features/tarefas/dates";
import { eventIdSchema } from "@/features/agenda/schemas";
import {
  addDays,
  dateKeyFromInstant,
  eventDatesInRange,
  expandWeeklySeries,
  intersectsIntervals,
  zonedDateTimeToIso,
} from "@/features/agenda/recurrence";

export type Event = Tables<"events">;
export type AgendaTask = Tables<"tasks">;

export async function getAgendaTimezone() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "America/Sao_Paulo";
  const { data } = await supabase
    .from("profiles")
    .select("timezone")
    .eq("id", user.id)
    .maybeSingle();
  try {
    if (data?.timezone) {
      new Intl.DateTimeFormat("en-US", { timeZone: data.timezone });
      return data.timezone;
    }
  } catch {
    // Mantém o fuso padrão quando o fuso do perfil é inválido.
  }
  return "America/Sao_Paulo";
}

export type AgendaEventItem = {
  kind: "evento";
  id: string;
  occurrenceDate: string;
  title: string;
  category: string;
  location: string | null;
  description: string | null;
  all_day: boolean;
  starts_at: string;
  ends_at: string;
  timezone: string;
  recurrence: string;
  recurrence_weekdays: number[] | null;
  recurrence_until: string | null;
};

export type AgendaTaskItem = {
  kind: "tarefa";
  id: string;
  occurrenceDate: string;
  title: string;
  due_date: string;
  due_time: string | null;
  quadrant: AgendaTask["quadrant"];
  status: AgendaTask["status"];
  starts_at: string;
  ends_at: string;
  overdue: boolean;
};

export type AgendaItem = AgendaEventItem | AgendaTaskItem;

function eventItemsForRange(
  event: Event,
  startsAt: string,
  endsAt: string,
  timezone: string,
  startDate: string,
  endDate: string,
): AgendaEventItem[] {
  return eventDatesInRange(
    { starts_at: startsAt, ends_at: endsAt, all_day: event.all_day },
    timezone,
    startDate,
    endDate,
  ).map((occurrenceDate) => ({
    kind: "evento",
    id: event.id,
    occurrenceDate,
    title: event.title,
    category: event.category,
    location: event.location,
    description: event.description,
    all_day: event.all_day,
    starts_at: startsAt,
    ends_at: endsAt,
    timezone: event.timezone,
    recurrence: event.recurrence,
    recurrence_weekdays: event.recurrence_weekdays,
    recurrence_until: event.recurrence_until,
  }));
}

export async function getAgendaRange(
  startDate: string,
  endDate: string,
  includeTasks = true,
  includeCompleted = false,
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { timezone: "America/Sao_Paulo", items: [] as AgendaItem[] };
  }

  const profileResult = await supabase
    .from("profiles")
    .select("timezone")
    .eq("id", user.id)
    .maybeSingle();
  let timezone = "America/Sao_Paulo";
  try {
    if (profileResult.data?.timezone) {
      new Intl.DateTimeFormat("en-US", {
        timeZone: profileResult.data.timezone,
      });
      timezone = profileResult.data.timezone;
    }
  } catch {
    // Mantém o fuso padrão quando o fuso do perfil é inválido.
  }

  const rangeStart = zonedDateTimeToIso(startDate, "00:00", timezone);
  const rangeEnd = new Date(
    Date.parse(zonedDateTimeToIso(addDays(endDate, 1), "00:00", timezone)) - 1,
  ).toISOString();
  let taskQuery = supabase
    .from("tasks")
    .select("*")
    .eq("user_id", user.id)
    .gte("due_date", startDate)
    .lte("due_date", endDate);
  if (!includeCompleted) taskQuery = taskQuery.eq("status", "pending");

  const [singleResult, seriesResult, taskResult] = await Promise.all([
    supabase
      .from("events")
      .select("*")
      .eq("user_id", user.id)
      .eq("recurrence", "none")
      .lte("starts_at", rangeEnd)
      .gte("ends_at", rangeStart),
    supabase
      .from("events")
      .select("*")
      .eq("user_id", user.id)
      .eq("recurrence", "weekly")
      .lte("starts_at", rangeEnd),
    includeTasks ? taskQuery : Promise.resolve({ data: [], error: null }),
  ]);
  if (singleResult.error || seriesResult.error || taskResult.error) {
    throw new Error("Não foi possível carregar a agenda.");
  }

  const events = (singleResult.data ?? []).flatMap((event) =>
    eventItemsForRange(
      event,
      event.starts_at,
      event.ends_at,
      timezone,
      startDate,
      endDate,
    ),
  );
  const series = (seriesResult.data ?? []).flatMap((event) =>
    expandWeeklySeries(
      event,
      dateKeyFromInstant(new Date(rangeStart), event.timezone),
      dateKeyFromInstant(new Date(rangeEnd), event.timezone),
    ).flatMap((occurrence) => {
      if (
        !intersectsIntervals(occurrence, {
          starts_at: rangeStart,
          ends_at: rangeEnd,
        })
      )
        return [];
      return eventItemsForRange(
        event,
        occurrence.starts_at,
        occurrence.ends_at,
        timezone,
        startDate,
        endDate,
      );
    }),
  );
  const tasks: AgendaTaskItem[] = (taskResult.data ?? []).map((task) => {
    const time = task.due_time?.slice(0, 5) ?? "00:00";
    const startsAt = zonedDateTimeToIso(task.due_date!, time, timezone);
    return {
      kind: "tarefa",
      id: task.id,
      occurrenceDate: task.due_date!,
      title: task.title,
      due_date: task.due_date!,
      due_time: task.due_time,
      quadrant: task.quadrant,
      status: task.status,
      starts_at: startsAt,
      ends_at: startsAt,
      overdue: task.status === "pending" && isOverdue(task, timezone),
    };
  });

  return {
    timezone,
    items: [...events, ...series, ...tasks].sort((a, b) => {
      if (a.occurrenceDate !== b.occurrenceDate)
        return a.occurrenceDate.localeCompare(b.occurrenceDate);
      if (a.kind === "evento" && b.kind === "tarefa" && a.all_day) return -1;
      if (a.kind === "tarefa" && b.kind === "evento" && b.all_day) return 1;
      if (
        a.kind === "evento" &&
        a.all_day !== (b.kind === "evento" && b.all_day)
      )
        return a.all_day ? -1 : 1;
      return a.starts_at.localeCompare(b.starts_at);
    }),
  };
}

export async function getEventById(id: string) {
  if (!eventIdSchema.safeParse(id).success) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error("Não foi possível carregar o compromisso.");
  return data;
}
