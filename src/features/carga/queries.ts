import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { dateInTimezone } from "@/features/inicio/dates";
import { addDateDays } from "@/lib/date-keys";
import { dayRange } from "@/lib/time";
import {
  dateKeyFromInstant,
  expandWeeklySeries,
} from "@/features/agenda/recurrence";
import { isApplicable } from "@/features/habitos/stats";
import {
  computeDayLoad,
  eventContributionForDay,
  type WorkloadEvent,
  type WorkloadTask,
} from "./load";

type Event = Tables<"events">;
type Task = Pick<
  Tables<"tasks">,
  "id" | "quadrant" | "due_date" | "completed_at"
>;
type Habit = Pick<Tables<"habits">, "weekdays" | "status">;

function validTimezone(value: string | null | undefined) {
  try {
    if (value) new Intl.DateTimeFormat("en-US", { timeZone: value });
    return value ?? "America/Sao_Paulo";
  } catch {
    return "America/Sao_Paulo";
  }
}

export async function getWorkloadData(requestedStartDay?: string) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError)
    throw new Error("Não foi possível carregar a carga de atividades.");

  let timezone = "America/Sao_Paulo";
  if (user) {
    const { data, error } = await supabase
      .from("profiles")
      .select("timezone")
      .eq("id", user.id)
      .maybeSingle();
    if (error)
      throw new Error("Não foi possível carregar a carga de atividades.");
    timezone = validTimezone(data?.timezone);
  }

  const today = dateInTimezone(new Date(), timezone);
  const startDay = requestedStartDay ?? today;
  const dates = Array.from({ length: 7 }, (_, index) =>
    addDateDays(startDay, index),
  );
  if (!user) {
    return {
      today,
      timezone,
      days: dates.map((date) => ({
        date,
        ...computeDayLoad({
          events: [],
          tasks: [],
          overduePending: 0,
          isToday: date === today,
          activeHabits: 0,
        }),
      })),
    };
  }

  const [windowStart] = dayRange(dates[0], timezone);
  const [, windowEnd] = dayRange(addDateDays(dates[6], 1), timezone);
  const overdueFilterDate = today;
  const [singleResult, seriesResult, taskResult, overdueResult, habitResult] =
    await Promise.all([
      supabase
        .from("events")
        .select("*")
        .eq("user_id", user.id)
        .eq("recurrence", "none")
        .lt("starts_at", windowEnd)
        .gt("ends_at", windowStart),
      supabase
        .from("events")
        .select("*")
        .eq("user_id", user.id)
        .eq("recurrence", "weekly")
        .lte("starts_at", windowEnd),
      supabase
        .from("tasks")
        .select("id, quadrant, due_date, completed_at")
        .eq("user_id", user.id)
        .or(
          `and(due_date.gte.${dates[0]},due_date.lte.${dates[6]}),and(completed_at.gte.${windowStart},completed_at.lt.${windowEnd})`,
        ),
      supabase
        .from("tasks")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("status", "pending")
        .lt("due_date", overdueFilterDate),
      supabase
        .from("habits")
        .select("weekdays, status")
        .eq("user_id", user.id)
        .eq("status", "active"),
    ]);
  if (
    singleResult.error ||
    seriesResult.error ||
    taskResult.error ||
    overdueResult.error ||
    habitResult.error
  ) {
    throw new Error("Não foi possível carregar a carga de atividades.");
  }

  const events = [
    ...(singleResult.data ?? []),
    ...(seriesResult.data ?? []).flatMap((event) => {
      const start = dateKeyFromInstant(new Date(windowStart), event.timezone);
      const end = dateKeyFromInstant(
        new Date(Date.parse(windowEnd) - 1),
        event.timezone,
      );
      return expandWeeklySeries(event, start, end);
    }),
  ];
  const tasks = (taskResult.data ?? []) as Task[];
  const habits = (habitResult.data ?? []) as Habit[];
  const overduePending = overdueResult.count ?? 0;
  const days = dates.map((date) => {
    const dayEvents: WorkloadEvent[] = events.flatMap((event) => {
      const contribution = eventContributionForDay(event, date, timezone);
      return contribution ? [contribution] : [];
    });
    const dayTasks: WorkloadTask[] = tasks.flatMap((task) => {
      const dueOnDay = task.due_date === date;
      const completedOnDay =
        task.completed_at !== null &&
        dateKeyFromInstant(new Date(task.completed_at), timezone) === date;
      if (!dueOnDay && !completedOnDay) return [];
      return [{ id: task.id, quadrant: task.quadrant }];
    });
    return {
      date,
      ...computeDayLoad({
        events: dayEvents,
        tasks: dayTasks,
        overduePending: date === today ? overduePending : 0,
        isToday: date === today,
        activeHabits: habits.filter((habit) =>
          isApplicable(habit.weekdays, date),
        ).length,
      }),
    };
  });
  return { today, timezone, days };
}
