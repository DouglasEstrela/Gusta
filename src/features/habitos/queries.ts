import type { Tables } from "@/lib/supabase/database.types";
import { createClient } from "@/lib/supabase/server";
import { dateInTimezone } from "@/features/inicio/dates";
import { addDateDays, isDateKey, startOfWeek } from "@/lib/date-keys";
import { habitIdSchema } from "./schemas";
import { isApplicable, summarizeHabitWeek } from "./stats";

export type Habit = Tables<"habits">;
type HabitCheckin = Pick<Tables<"habit_checkins">, "habit_id" | "day">;
export type HabitForDay = Habit & {
  checked: boolean;
  weekSummary: ReturnType<typeof summarizeHabitWeek>;
};

async function habitContext() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) throw new Error("Não foi possível carregar seus hábitos.");
  if (!user) return { supabase, user: null, timezone: "America/Sao_Paulo" };
  const { data } = await supabase
    .from("profiles")
    .select("timezone")
    .eq("id", user.id)
    .maybeSingle();
  let timezone = data?.timezone ?? "America/Sao_Paulo";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: timezone });
  } catch {
    timezone = "America/Sao_Paulo";
  }
  return { supabase, user, timezone };
}

export async function getHabitsForDay(requestedDay?: string) {
  const { supabase, user, timezone } = await habitContext();
  const today = dateInTimezone(new Date(), timezone);
  const selectedDay =
    requestedDay && isDateKey(requestedDay) && requestedDay <= today
      ? requestedDay
      : today;
  if (!user)
    return {
      active: [] as HabitForDay[],
      archived: [] as Habit[],
      hasAnyHabits: false,
      timezone,
      today,
      selectedDay,
    };
  const [habitsResult, checkinsResult] = await Promise.all([
    supabase
      .from("habits")
      .select("*")
      .eq("user_id", user.id)
      .order("title", { ascending: true }),
    supabase
      .from("habit_checkins")
      .select("habit_id, day")
      .eq("user_id", user.id)
      .gte("day", startOfWeek(selectedDay))
      .lte("day", selectedDay),
  ]);
  if (habitsResult.error || checkinsResult.error)
    throw new Error("Não foi possível carregar seus hábitos.");
  const habits = habitsResult.data ?? [];
  const checkins = (checkinsResult.data ?? []) as HabitCheckin[];
  const active = habits
    .filter(
      (habit) =>
        habit.status === "active" && isApplicable(habit.weekdays, selectedDay),
    )
    .map((habit) => {
      const days = checkins
        .filter((checkin) => checkin.habit_id === habit.id)
        .map((checkin) => checkin.day);
      return {
        ...habit,
        checked: days.includes(selectedDay),
        weekSummary: summarizeHabitWeek(habit.weekdays, days, selectedDay),
      };
    });
  return {
    active,
    archived: habits.filter((habit) => habit.status === "archived"),
    hasAnyHabits: habits.length > 0,
    timezone,
    today,
    selectedDay,
  };
}

export async function getHabitById(id: string) {
  if (!habitIdSchema.safeParse(id).success) return null;
  const { supabase, user } = await habitContext();
  if (!user) return null;
  const { data, error } = await supabase
    .from("habits")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw new Error("Não foi possível carregar o hábito.");
  return data;
}

export async function getHabitsForHome() {
  const result = await getHabitsForDay();
  return {
    today: result.today,
    habits: result.active.filter(
      (habit) =>
        habit.status === "active" && isApplicable(habit.weekdays, result.today),
    ),
  };
}

export function previousHabitDay(day: string) {
  return addDateDays(day, -1);
}
